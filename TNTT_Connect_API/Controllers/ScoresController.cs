using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TNTT_Connect_API.Data;
using TNTT_Connect_API.Models;

namespace TNTT_Connect_API.Controllers;

[ApiController]
[Route("api/scores")]
[Authorize(Roles = "SUPER_ADMIN,EXECUTIVE,TEACHER")]
public sealed class ScoresController(AppDbContext context) : ControllerBase
{
    public sealed record SaveScoreRequest(Guid StudentId, Guid ClassGroupId, string Subject, int Semester, AssessmentType AssessmentType, decimal? Value);

    [HttpGet("classes/{classGroupId:guid}")]
    public async Task<IActionResult> GetGradeBook(Guid classGroupId, [FromQuery] int semester = 1, [FromQuery] string subject = "Giáo lý")
    {
        subject = NormalizeSubject(subject);
        if (semester is not (1 or 2)) return BadRequest(new { message = "Học kỳ chỉ có thể là 1 hoặc 2." });
        if (!await CanAccessClass(classGroupId)) return Forbid();

        var isLocked = await context.GradeBookLocks.AsNoTracking()
            .Where(x => x.ClassGroupId == classGroupId && x.Semester == semester)
            .Select(x => x.IsLocked).FirstOrDefaultAsync();
        var rows = await context.ClassEnrollments.AsNoTracking()
            .Where(x => x.ClassGroupId == classGroupId && x.LeftAt == null && x.Student.IsActive)
            .OrderBy(x => x.Student.FullName)
            .Select(x => new
            {
                id = x.StudentId,
                name = x.Student.FullName,
                christian = x.Student.ChristianName,
                scores = context.Scores.Where(s => s.StudentId == x.StudentId && s.ClassGroupId == classGroupId && s.Semester == semester && s.Subject == subject)
                    .Select(s => new { assessmentType = s.AssessmentType, value = s.Value }).ToList()
            }).ToListAsync();
        return Ok(new { classGroupId, semester, subject, isLocked, students = rows });
    }

    [HttpPut]
    public async Task<IActionResult> Save(SaveScoreRequest request)
    {
        var subject = NormalizeSubject(request.Subject);
        if (request.Semester is not (1 or 2)) return BadRequest(new { message = "Học kỳ chỉ có thể là 1 hoặc 2." });
        if (request.Value is < 0 or > 10) return BadRequest(new { message = "Điểm phải nằm trong khoảng từ 0 đến 10." });
        if (!Enum.IsDefined(request.AssessmentType)) return BadRequest(new { message = "Loại điểm không hợp lệ." });
        if (!await CanAccessClass(request.ClassGroupId)) return Forbid();
        if (await context.GradeBookLocks.AnyAsync(x => x.ClassGroupId == request.ClassGroupId && x.Semester == request.Semester && x.IsLocked))
            return Conflict(new { message = "Sổ điểm của học kỳ này đã khóa." });
        if (!await context.ClassEnrollments.AnyAsync(x => x.ClassGroupId == request.ClassGroupId && x.StudentId == request.StudentId && x.LeftAt == null && x.Student.IsActive))
            return BadRequest(new { message = "Thiếu nhi không thuộc lớp được chọn." });
        var userId = CurrentUserId();
        if (userId is null) return Unauthorized();

        var score = await context.Scores.SingleOrDefaultAsync(x => x.StudentId == request.StudentId && x.ClassGroupId == request.ClassGroupId && x.Subject == subject && x.Semester == request.Semester && x.AssessmentType == request.AssessmentType);
        var now = DateTimeOffset.UtcNow;
        if (request.Value is null)
        {
            if (score is not null) context.Scores.Remove(score);
        }
        else if (score is null)
        {
            score = new Score { Id = Guid.NewGuid(), StudentId = request.StudentId, ClassGroupId = request.ClassGroupId, EnteredByUserId = userId.Value, Subject = subject, Semester = request.Semester, AssessmentType = request.AssessmentType, Value = request.Value.Value, CreatedAt = now };
            context.Scores.Add(score);
        }
        else
        {
            score.Value = request.Value.Value; score.EnteredByUserId = userId.Value; score.UpdatedAt = now;
        }
        context.AuditLogs.Add(new AuditLog { Id = Guid.NewGuid(), ActorUserId = userId, Action = request.Value is null ? "SCORE.DELETED" : "SCORE.SAVED", EntityType = nameof(Score), EntityId = score?.Id.ToString(), DetailJson = JsonSerializer.Serialize(new { request.StudentId, request.ClassGroupId, subject, request.Semester, request.AssessmentType, request.Value }), CreatedAt = now });
        await context.SaveChangesAsync();
        return Ok(new { request.StudentId, request.AssessmentType, value = request.Value });
    }

    private static string NormalizeSubject(string? value) => string.IsNullOrWhiteSpace(value) ? "Giáo lý" : value.Trim();
    private Guid? CurrentUserId() => Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : null;
    private async Task<bool> CanAccessClass(Guid classGroupId)
    {
        if (User.IsInRole(SystemRoles.SuperAdmin) || User.IsInRole(SystemRoles.Executive)) return await context.ClassGroups.AnyAsync(x => x.Id == classGroupId && x.IsActive);
        var userId = CurrentUserId();
        return userId.HasValue && await context.ClassAssignments.AnyAsync(x => x.ClassGroupId == classGroupId && x.UserId == userId);
    }
}
