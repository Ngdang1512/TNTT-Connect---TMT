using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TNTT_Connect_API.Data;
using TNTT_Connect_API.Models;

namespace TNTT_Connect_API.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "SUPER_ADMIN,EXECUTIVE,TEACHER")]
public class AttendanceController(AppDbContext context) : ControllerBase
{
    public sealed record QrRequest(string? QrCode, Guid ClassGroupId, AttendanceKind Kind = AttendanceKind.Class);
    public sealed record ManualAttendanceRequest(Guid StudentId, Guid ClassGroupId, DateOnly AttendanceDate, AttendanceKind Kind, AttendanceStatus Status);

    [HttpGet("classes")]
    public async Task<IActionResult> GetAccessibleClasses()
    {
        var query = context.ClassGroups.AsNoTracking().Where(x => x.IsActive && x.AcademicYear.IsCurrent);
        if (User.IsInRole(SystemRoles.Teacher))
        {
            var userId = CurrentUserId();
            if (userId is null) return Unauthorized();
            query = query.Where(x => x.Assignments.Any(a => a.UserId == userId));
        }

        var classes = await query.OrderBy(x => x.Name).Select(x => new
        {
            x.Id, x.Name, x.Nganh, x.PhanDoan,
            studentCount = x.Enrollments.Count(e => e.LeftAt == null && e.Student.IsActive)
        }).ToListAsync();
        return Ok(classes);
    }

    [HttpGet("classes/{classGroupId:guid}")]
    public async Task<IActionResult> GetClassAttendance(Guid classGroupId, [FromQuery] DateOnly? date, [FromQuery] AttendanceKind kind = AttendanceKind.Class)
    {
        if (!await CanAccessClass(classGroupId)) return Forbid();
        var attendanceDate = date ?? DateOnly.FromDateTime(DateTime.Today);
        var roster = await context.ClassEnrollments.AsNoTracking()
            .Where(x => x.ClassGroupId == classGroupId && x.LeftAt == null && x.Student.IsActive)
            .OrderBy(x => x.Student.FullName)
            .Select(x => new
            {
                id = x.StudentId,
                name = x.Student.FullName,
                christian = x.Student.ChristianName,
                className = x.ClassGroup.Name,
                status = context.Attendances.Where(a => a.StudentId == x.StudentId && a.AttendanceDate == attendanceDate && a.Kind == kind).Select(a => (AttendanceStatus?)a.Status).FirstOrDefault() ?? AttendanceStatus.Absent,
                hasRecord = context.Attendances.Any(a => a.StudentId == x.StudentId && a.AttendanceDate == attendanceDate && a.Kind == kind),
                source = context.Attendances.Where(a => a.StudentId == x.StudentId && a.AttendanceDate == attendanceDate && a.Kind == kind).Select(a => (AttendanceSource?)a.Source).FirstOrDefault(),
                occurredAt = context.Attendances.Where(a => a.StudentId == x.StudentId && a.AttendanceDate == attendanceDate && a.Kind == kind).Select(a => (DateTimeOffset?)a.OccurredAt).FirstOrDefault()
            }).ToListAsync();
        return Ok(new { classGroupId, attendanceDate, kind, students = roster });
    }

    [HttpPut("manual")]
    public async Task<IActionResult> SaveManual(ManualAttendanceRequest request)
    {
        if (!await CanAccessClass(request.ClassGroupId)) return Forbid();
        var enrolled = await context.ClassEnrollments.AnyAsync(x => x.ClassGroupId == request.ClassGroupId && x.StudentId == request.StudentId && x.LeftAt == null && x.Student.IsActive);
        if (!enrolled) return BadRequest(new { message = "Thiếu nhi không thuộc lớp được chọn." });
        var userId = CurrentUserId();
        if (userId is null) return Unauthorized();

        var attendance = await context.Attendances.SingleOrDefaultAsync(x => x.StudentId == request.StudentId && x.AttendanceDate == request.AttendanceDate && x.Kind == request.Kind);
        var previousStatus = attendance?.Status;
        if (attendance is null)
        {
            attendance = new Attendance
            {
                Id = Guid.NewGuid(), StudentId = request.StudentId, ClassGroupId = request.ClassGroupId,
                RecordedByUserId = userId.Value, ClientEventId = Guid.NewGuid(), AttendanceDate = request.AttendanceDate,
                Kind = request.Kind, Status = request.Status, Source = AttendanceSource.Manual,
                OccurredAt = DateTimeOffset.UtcNow, ReceivedAt = DateTimeOffset.UtcNow
            };
            context.Attendances.Add(attendance);
        }
        else
        {
            attendance.Status = request.Status; attendance.RecordedByUserId = userId.Value;
            attendance.ClassGroupId = request.ClassGroupId; attendance.Source = AttendanceSource.Manual;
            attendance.OccurredAt = DateTimeOffset.UtcNow; attendance.ReceivedAt = DateTimeOffset.UtcNow;
        }
        context.AttendanceChanges.Add(new AttendanceChange
        {
            Id = Guid.NewGuid(), AttendanceId = attendance.Id, StudentId = request.StudentId,
            ClassGroupId = request.ClassGroupId, ActorUserId = userId.Value,
            PreviousStatus = previousStatus, NewStatus = request.Status,
            Source = AttendanceSource.Manual, ChangedAt = attendance.OccurredAt
        });
        await context.SaveChangesAsync();
        return Ok(new { attendance.Id, attendance.Status, attendance.AttendanceDate, attendance.Kind, attendance.Source, attendance.OccurredAt });
    }

    [HttpPost("scan")]
    public async Task<IActionResult> Scan(QrRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.QrCode) || !request.QrCode.StartsWith("tntt:v1:attendance:", StringComparison.Ordinal))
            return BadRequest(new { message = "Mã QR không hợp lệ." });
        if (!await CanAccessClass(request.ClassGroupId)) return Forbid();
        var tokenHash = TNTT_Connect_API.Security.SessionToken.Hash(request.QrCode.Trim());
        var qrCredential = await context.QrCredentials.SingleOrDefaultAsync(x => x.TokenHash == tokenHash && x.Purpose == QrPurpose.StudentAttendance && x.RevokedAt == null && x.StudentId != null);
        if (qrCredential is null) return NotFound(new { message = "QR không tồn tại hoặc đã bị thu hồi." });
        var studentId = qrCredential.StudentId!.Value;
        var enrollment = await context.ClassEnrollments.Include(x => x.Student).Include(x => x.ClassGroup)
            .SingleOrDefaultAsync(x => x.StudentId == studentId && x.ClassGroupId == request.ClassGroupId && x.LeftAt == null && x.Student.IsActive && x.ClassGroup.IsActive);
        if (enrollment is null) return BadRequest(new { message = "Thiếu nhi không thuộc lớp đang điểm danh." });
        var userId = CurrentUserId();
        if (userId is null) return Unauthorized();
        var today = DateOnly.FromDateTime(DateTime.Today);
        var attendance = await context.Attendances.SingleOrDefaultAsync(x => x.StudentId == studentId && x.AttendanceDate == today && x.Kind == request.Kind);
        if (attendance is not null && attendance.Status is AttendanceStatus.Present or AttendanceStatus.Late)
        {
            var scannedAt = DateTimeOffset.UtcNow;
            qrCredential.LastUsedAt = scannedAt;
            context.AttendanceChanges.Add(new AttendanceChange
            {
                Id = Guid.NewGuid(), AttendanceId = attendance.Id, StudentId = studentId,
                ClassGroupId = enrollment.ClassGroupId, ActorUserId = userId.Value,
                PreviousStatus = attendance.Status, NewStatus = attendance.Status,
                Source = AttendanceSource.Qr, IsDuplicate = true, ChangedAt = scannedAt
            });
            await context.SaveChangesAsync();
            return Ok(new
            {
                message = "Thiếu nhi đã được điểm danh trước đó.", alreadyRecorded = true,
                studentId, studentName = enrollment.Student.FullName, className = enrollment.ClassGroup.Name,
                nganh = enrollment.ClassGroup.Nganh, phanDoan = enrollment.ClassGroup.PhanDoan,
                status = attendance.Status, source = attendance.Source, occurredAt = attendance.OccurredAt, scannedAt
            });
        }
        var previousStatus = attendance?.Status;
        if (attendance is null)
        {
            attendance = new Attendance { Id = Guid.NewGuid(), StudentId = studentId, ClassGroupId = enrollment.ClassGroupId, RecordedByUserId = userId.Value, ClientEventId = Guid.NewGuid(), AttendanceDate = today, Kind = request.Kind, Status = AttendanceStatus.Present, Source = AttendanceSource.Qr, OccurredAt = DateTimeOffset.UtcNow, ReceivedAt = DateTimeOffset.UtcNow };
            context.Attendances.Add(attendance);
        }
        else
        {
            attendance.Status = AttendanceStatus.Present; attendance.Source = AttendanceSource.Qr;
            attendance.RecordedByUserId = userId.Value; attendance.OccurredAt = DateTimeOffset.UtcNow; attendance.ReceivedAt = DateTimeOffset.UtcNow;
        }
        qrCredential.LastUsedAt = DateTimeOffset.UtcNow;
        context.AttendanceChanges.Add(new AttendanceChange
        {
            Id = Guid.NewGuid(), AttendanceId = attendance.Id, StudentId = studentId,
            ClassGroupId = enrollment.ClassGroupId, ActorUserId = userId.Value,
            PreviousStatus = previousStatus, NewStatus = AttendanceStatus.Present,
            Source = AttendanceSource.Qr, IsDuplicate = false, ChangedAt = attendance.OccurredAt
        });
        await context.SaveChangesAsync();
        return Ok(new { message = "Điểm danh thành công.", alreadyRecorded = false, studentId, studentName = enrollment.Student.FullName, className = enrollment.ClassGroup.Name, nganh = enrollment.ClassGroup.Nganh, phanDoan = enrollment.ClassGroup.PhanDoan, status = attendance.Status, source = attendance.Source, occurredAt = attendance.OccurredAt, scannedAt = attendance.OccurredAt });
    }

    [HttpGet("history")]
    public async Task<IActionResult> GetHistory([FromQuery] Guid classGroupId, [FromQuery] DateOnly? date, [FromQuery] Guid? studentId, [FromQuery] AttendanceKind? kind)
    {
        if (!await CanAccessClass(classGroupId)) return Forbid();
        var query = context.AttendanceChanges.AsNoTracking().Where(x => x.ClassGroupId == classGroupId);
        if (date.HasValue)
            query = query.Where(x => x.Attendance.AttendanceDate == date.Value);
        if (studentId.HasValue) query = query.Where(x => x.StudentId == studentId.Value);
        if (kind.HasValue) query = query.Where(x => x.Attendance.Kind == kind.Value);
        var rows = await query.OrderByDescending(x => x.ChangedAt).Take(500).Select(x => new
        {
            x.Id, x.AttendanceId, x.StudentId, studentName = x.Student.FullName,
            x.ClassGroupId, className = x.ClassGroup.Name, x.PreviousStatus, x.NewStatus,
            x.Source, x.IsDuplicate, x.ChangedAt, actorName = x.ActorUser.DisplayName
        }).ToListAsync();
        return Ok(rows);
    }

    [HttpGet("report")]
    public async Task<IActionResult> GetReport([FromQuery] Guid classGroupId, [FromQuery] DateOnly from, [FromQuery] DateOnly to)
    {
        if (!await CanAccessClass(classGroupId)) return Forbid();
        if (to < from || to.DayNumber - from.DayNumber > 370)
            return BadRequest(new { message = "Khoảng báo cáo không hợp lệ hoặc dài hơn 53 tuần." });
        var classInfo = await context.ClassGroups.AsNoTracking().Where(x => x.Id == classGroupId)
            .Select(x => new { x.Id, x.Name }).SingleAsync();
        var students = await context.ClassEnrollments.AsNoTracking()
            .Where(x => x.ClassGroupId == classGroupId && x.LeftAt == null && x.Student.IsActive)
            .Select(x => new { id = x.StudentId, name = x.Student.FullName, christian = x.Student.ChristianName })
            .ToListAsync();
        var attendances = await context.Attendances.AsNoTracking()
            .Where(x => x.ClassGroupId == classGroupId && x.AttendanceDate >= from && x.AttendanceDate <= to &&
                (x.Status == AttendanceStatus.Present || x.Status == AttendanceStatus.Late))
            .Select(x => new { x.StudentId, x.AttendanceDate, x.Kind, x.Status })
            .ToListAsync();
        return Ok(new { classGroup = classInfo, from, to, students, attendances });
    }

    private Guid? CurrentUserId() => Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : null;
    private async Task<bool> CanAccessClass(Guid classGroupId)
    {
        if (User.IsInRole(SystemRoles.SuperAdmin) || User.IsInRole(SystemRoles.Executive)) return await context.ClassGroups.AnyAsync(x => x.Id == classGroupId && x.IsActive);
        var userId = CurrentUserId();
        return userId.HasValue && await context.ClassAssignments.AnyAsync(x => x.ClassGroupId == classGroupId && x.UserId == userId);
    }
}
