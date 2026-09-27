using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TNTT_Connect_API.Data;
using TNTT_Connect_API.Models;

namespace TNTT_Connect_API.Controllers;

[ApiController]
[Route("api/classes")]
[Authorize(Roles = "SUPER_ADMIN,EXECUTIVE")]
public sealed class ClassesController(AppDbContext dbContext) : ControllerBase
{
    public sealed record SaveClassRequest(Guid AcademicYearId, string Name, string Nganh, string PhanDoan, bool IsActive);
    public sealed record AssignTeachersRequest(Guid[] UserIds, Guid? LeadTeacherId);

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] Guid? academicYearId)
    {
        var query = dbContext.ClassGroups.AsNoTracking().Where(x => academicYearId == null || x.AcademicYearId == academicYearId);
        return Ok(await query.OrderBy(x => x.Name).Select(x => new
        {
            x.Id, x.AcademicYearId, academicYearName = x.AcademicYear.Name, x.Name, x.Nganh, x.PhanDoan, x.IsActive,
            studentCount = x.Enrollments.Count(e => e.LeftAt == null),
            teachers = x.Assignments.Select(a => new { a.UserId, a.User.DisplayName, a.IsLeadTeacher }).OrderByDescending(a => a.IsLeadTeacher).ThenBy(a => a.DisplayName).ToArray()
        }).ToListAsync());
    }

    [HttpGet("teachers")]
    public async Task<IActionResult> GetAssignableTeachers()
    {
        return Ok(await dbContext.Users.AsNoTracking()
            .Where(x => x.Status == UserStatus.Active && x.UserRoles.Any(r => r.Role.Code == SystemRoles.Teacher))
            .OrderBy(x => x.DisplayName)
            .Select(x => new { x.Id, x.UserName, x.DisplayName })
            .ToListAsync());
    }

    [HttpPost]
    [Authorize(Roles = "SUPER_ADMIN,EXECUTIVE")]
    public async Task<IActionResult> Create(SaveClassRequest request)
    {
        if (!await dbContext.AcademicYears.AnyAsync(x => x.Id == request.AcademicYearId)) return BadRequest(new { message = "Năm học không tồn tại." });
        if (string.IsNullOrWhiteSpace(request.Name)) return BadRequest(new { message = "Tên lớp là bắt buộc." });
        var item = new ClassGroup { Id = Guid.NewGuid(), AcademicYearId = request.AcademicYearId, Name = request.Name.Trim(), Nganh = request.Nganh.Trim(), PhanDoan = request.PhanDoan.Trim(), IsActive = request.IsActive };
        dbContext.ClassGroups.Add(item); AddAudit("CLASS.CREATED", item.Id); await dbContext.SaveChangesAsync(); return Ok(new { item.Id });
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "SUPER_ADMIN,EXECUTIVE")]
    public async Task<IActionResult> Update(Guid id, SaveClassRequest request)
    {
        var item = await dbContext.ClassGroups.FindAsync(id); if (item is null) return NotFound();
        item.AcademicYearId = request.AcademicYearId; item.Name = request.Name.Trim(); item.Nganh = request.Nganh.Trim(); item.PhanDoan = request.PhanDoan.Trim(); item.IsActive = request.IsActive;
        AddAudit("CLASS.UPDATED", item.Id); await dbContext.SaveChangesAsync(); return NoContent();
    }

    [HttpPut("{id:guid}/teachers")]
    public async Task<IActionResult> AssignTeachers(Guid id, AssignTeachersRequest request)
    {
        var targetClass = await dbContext.ClassGroups.AsNoTracking().Where(x => x.Id == id)
            .Select(x => new { x.Id, x.AcademicYearId, x.Name }).SingleOrDefaultAsync();
        if (targetClass is null) return NotFound();
        var ids = request.UserIds.Distinct().ToList();
        var validIds = await dbContext.Users.Where(x => ids.Contains(x.Id) && x.Status == UserStatus.Active && x.UserRoles.Any(r => r.Role.Code == SystemRoles.Teacher)).Select(x => x.Id).ToListAsync();
        if (validIds.Count != ids.Count) return BadRequest(new { message = "Có GLV không hợp lệ hoặc đã bị khóa." });
        if (request.LeadTeacherId is not null && !validIds.Contains(request.LeadTeacherId.Value)) return BadRequest(new { message = "GLV phụ trách phải nằm trong danh sách phân công." });

        await dbContext.ClassAssignments.Where(x => x.ClassGroupId == id).ExecuteDeleteAsync();
        dbContext.ClassAssignments.AddRange(validIds.Select(userId => new ClassAssignment { Id = Guid.NewGuid(), ClassGroupId = id, UserId = userId, IsLeadTeacher = userId == request.LeadTeacherId, AssignedAt = DateTimeOffset.UtcNow }));
        AddAudit("CLASS.TEACHERS_ASSIGNED", id); await dbContext.SaveChangesAsync(); return NoContent();
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "SUPER_ADMIN,EXECUTIVE")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var item = await dbContext.ClassGroups.Include(x => x.Enrollments).SingleOrDefaultAsync(x => x.Id == id);
        if (item is null) return NotFound();
        if (item.Enrollments.Count != 0)
            return Conflict(new { message = "Lớp đang có hồ sơ thiếu nhi. Hãy chuyển thiếu nhi sang lớp khác trước khi xóa." });

        await dbContext.ClassAssignments.Where(x => x.ClassGroupId == id).ExecuteDeleteAsync();
        dbContext.ClassGroups.Remove(item);
        AddAudit("CLASS.DELETED", id);
        await dbContext.SaveChangesAsync();
        return NoContent();
    }

    private void AddAudit(string action, Guid id) => dbContext.AuditLogs.Add(new AuditLog { Id = Guid.NewGuid(), ActorUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!), Action = action, EntityType = nameof(ClassGroup), EntityId = id.ToString(), CreatedAt = DateTimeOffset.UtcNow });
}
