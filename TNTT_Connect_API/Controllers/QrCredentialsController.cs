using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TNTT_Connect_API.Data;
using TNTT_Connect_API.Models;
using TNTT_Connect_API.Security;

namespace TNTT_Connect_API.Controllers;

[ApiController]
[Route("api/qr-credentials")]
[Authorize(Roles = "SUPER_ADMIN,EXECUTIVE,TEACHER")]
public sealed class QrCredentialsController(AppDbContext context, IDataProtectionProvider dataProtectionProvider) : ControllerBase
{
    private readonly IDataProtector qrProtector = dataProtectionProvider.CreateProtector("TNTT.Connect.StudentAttendanceQr.v1");

    [HttpGet("students/{studentId:guid}")]
    public async Task<IActionResult> GetStudentQrStatus(Guid studentId)
    {
        if (!await CanManageStudentQr(studentId)) return Forbid();
        var student = await context.Students.AsNoTracking().Where(x => x.Id == studentId && x.IsActive)
            .Select(x => new { x.Id, x.FullName }).SingleOrDefaultAsync();
        if (student is null) return NotFound(new { message = "Không tìm thấy thiếu nhi." });
        var credential = await context.QrCredentials.AsNoTracking()
            .Where(x => x.StudentId == studentId && x.Purpose == QrPurpose.StudentAttendance && x.RevokedAt == null)
            .OrderByDescending(x => x.IssuedAt)
            .Select(x => new { x.Id, x.IssuedAt, x.LastUsedAt, x.ProtectedPayload }).FirstOrDefaultAsync();
        string? qrValue = null;
        if (!string.IsNullOrWhiteSpace(credential?.ProtectedPayload))
        {
            try { qrValue = qrProtector.Unprotect(credential.ProtectedPayload); }
            catch { /* The credential can still be revoked or reissued if an old key is unavailable. */ }
        }
        var publicCredential = credential is null ? null : new { credential.Id, credential.IssuedAt, credential.LastUsedAt };
        return Ok(new { student.Id, student.FullName, hasActiveQr = credential is not null, qrValue, credential = publicCredential });
    }

    [HttpPost("students/{studentId:guid}/issue")]
    public async Task<IActionResult> IssueStudentQr(Guid studentId)
    {
        if (!await CanManageStudentQr(studentId)) return Forbid();
        var student = await context.Students.SingleOrDefaultAsync(x => x.Id == studentId && x.IsActive);
        if (student is null) return NotFound(new { message = "Không tìm thấy thiếu nhi." });
        var now = DateTimeOffset.UtcNow;
        var active = await context.QrCredentials.Where(x => x.StudentId == studentId && x.Purpose == QrPurpose.StudentAttendance && x.RevokedAt == null).ToListAsync();
        foreach (var item in active) item.RevokedAt = now;

        var rawToken = SessionToken.Create();
        var qrValue = $"tntt:v1:attendance:{rawToken}";
        var credential = new QrCredential
        {
            Id = Guid.NewGuid(), OwnerType = QrOwnerType.Student, Purpose = QrPurpose.StudentAttendance,
            StudentId = studentId, TokenHash = SessionToken.Hash(qrValue), ProtectedPayload = qrProtector.Protect(qrValue), IssuedAt = now
        };
        context.QrCredentials.Add(credential);
        AddAudit("QR.STUDENT_ISSUED", credential.Id, new { studentId, revokedCredentialCount = active.Count });
        await context.SaveChangesAsync();
        return Ok(new { credential.Id, studentId, student.FullName, credential.IssuedAt, qrValue });
    }

    [HttpPost("students/{studentId:guid}/revoke")]
    public async Task<IActionResult> RevokeStudentQr(Guid studentId)
    {
        if (!await CanManageStudentQr(studentId)) return Forbid();
        var now = DateTimeOffset.UtcNow;
        var active = await context.QrCredentials.Where(x => x.StudentId == studentId && x.Purpose == QrPurpose.StudentAttendance && x.RevokedAt == null).ToListAsync();
        if (active.Count == 0) return NotFound(new { message = "Thiếu nhi chưa có QR đang hoạt động." });
        foreach (var item in active) item.RevokedAt = now;
        AddAudit("QR.STUDENT_REVOKED", active[0].Id, new { studentId, revokedCredentialCount = active.Count });
        await context.SaveChangesAsync();
        return NoContent();
    }

    private void AddAudit(string action, Guid credentialId, object detail)
    {
        Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var actorId);
        context.AuditLogs.Add(new AuditLog { Id = Guid.NewGuid(), ActorUserId = actorId, Action = action, EntityType = nameof(QrCredential), EntityId = credentialId.ToString(), DetailJson = JsonSerializer.Serialize(detail), CreatedAt = DateTimeOffset.UtcNow });
    }

    private async Task<bool> CanManageStudentQr(Guid studentId)
    {
        if (User.IsInRole(SystemRoles.SuperAdmin) || User.IsInRole(SystemRoles.Executive))
            return await context.Students.AnyAsync(x => x.Id == studentId && x.IsActive);
        if (!Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId)) return false;
        return await context.ClassEnrollments.AnyAsync(x => x.StudentId == studentId && x.LeftAt == null && x.Student.IsActive && x.ClassGroup.IsActive && x.ClassGroup.Assignments.Any(a => a.UserId == userId));
    }
}
