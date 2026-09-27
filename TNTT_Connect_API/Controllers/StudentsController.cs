using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TNTT_Connect_API.Data;
using TNTT_Connect_API.Models;

namespace TNTT_Connect_API.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "SUPER_ADMIN,EXECUTIVE")]
public class StudentsController(AppDbContext context) : ControllerBase
{
    public sealed record StudentUpsertRequest(string? FullName, string? ChristianName, string? Gender, DateOnly? DateOfBirth, string? Notes, string? Phone, Guid? ClassGroupId);

    [HttpGet]
    public async Task<IActionResult> GetStudents()
    {
        var students = await context.Students.AsNoTracking()
            .Where(x => x.IsActive)
            .OrderBy(x => x.FullName)
            .Select(x => new
            {
                x.Id, x.FullName, x.ChristianName, x.Gender, x.DateOfBirth, x.Notes, x.Phone, x.IsActive,
                currentClass = x.ClassEnrollments.Where(e => e.LeftAt == null)
                    .OrderByDescending(e => e.ClassGroup.AcademicYear.IsCurrent)
                    .ThenByDescending(e => e.ClassGroup.AcademicYear.StartsOn)
                    .Select(e => new { id = e.ClassGroupId, e.ClassGroup.Name, e.ClassGroup.Nganh, e.ClassGroup.PhanDoan })
                    .FirstOrDefault()
            }).ToListAsync();
        return Ok(students);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetStudent(Guid id)
    {
        var student = await context.Students.AsNoTracking().Where(x => x.Id == id)
            .Select(x => new { x.Id, x.FullName, x.ChristianName, x.Gender, x.DateOfBirth, x.Notes, x.Phone, x.IsActive,
                currentClass = x.ClassEnrollments.Where(e => e.LeftAt == null).OrderByDescending(e => e.ClassGroup.AcademicYear.IsCurrent).ThenByDescending(e => e.ClassGroup.AcademicYear.StartsOn).Select(e => new { id = e.ClassGroupId, e.ClassGroup.Name, e.ClassGroup.Nganh, e.ClassGroup.PhanDoan }).FirstOrDefault() })
            .SingleOrDefaultAsync();
        return student is null ? NotFound(new { message = "Không tìm thấy thiếu nhi." }) : Ok(student);
    }

    [HttpPost]
    public async Task<IActionResult> CreateStudent(StudentUpsertRequest request)
    {
        var error = await Validate(request); if (error is not null) return BadRequest(new { message = error });
        var student = NewStudent(request);
        context.Students.Add(student); AddEnrollment(student.Id, request.ClassGroupId!.Value); await context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetStudent), new { id = student.Id }, await BuildResponse(student.Id));
    }

    [HttpPost("bulk")]
    public async Task<IActionResult> CreateStudentsBulk(List<StudentUpsertRequest> requests)
    {
        if (requests.Count == 0) return BadRequest(new { message = "Danh sách import rỗng." });
        var classIds = requests.Where(x => x.ClassGroupId.HasValue).Select(x => x.ClassGroupId!.Value).Distinct().ToList();
        var validClassIds = await context.ClassGroups.Where(x => classIds.Contains(x.Id) && x.IsActive).Select(x => x.Id).ToArrayAsync();
        if (classIds.Count != validClassIds.Length || requests.Any(x => string.IsNullOrWhiteSpace(x.FullName) || x.ClassGroupId is null))
            return BadRequest(new { message = "Mỗi thiếu nhi phải có họ tên và lớp hợp lệ." });
        var students = requests.Select(NewStudent).ToList();
        context.Students.AddRange(students);
        context.ClassEnrollments.AddRange(students.Select((student, i) => new ClassEnrollment { Id = Guid.NewGuid(), StudentId = student.Id, ClassGroupId = requests[i].ClassGroupId!.Value, EnrolledAt = DateTimeOffset.UtcNow }));
        await context.SaveChangesAsync();
        return Ok(students.Select((student, i) => new
        {
            student.Id, student.FullName, student.ChristianName, student.Gender, student.DateOfBirth, student.Notes, student.Phone, student.IsActive,
            currentClass = new { id = requests[i].ClassGroupId, name = "", nganh = "", phanDoan = "" }
        }));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateStudent(Guid id, StudentUpsertRequest request)
    {
        var error = await Validate(request); if (error is not null) return BadRequest(new { message = error });
        var student = await context.Students.Include(x => x.ClassEnrollments).SingleOrDefaultAsync(x => x.Id == id); if (student is null) return NotFound();
        student.FullName = request.FullName!.Trim(); student.ChristianName = request.ChristianName?.Trim() ?? ""; student.Gender = NormalizeGender(request.Gender); student.DateOfBirth = request.DateOfBirth; student.Notes = request.Notes?.Trim() ?? ""; student.Phone = request.Phone?.Trim() ?? ""; student.UpdatedAt = DateTimeOffset.UtcNow;
        var active = student.ClassEnrollments.FirstOrDefault(x => x.LeftAt == null);
        if (active?.ClassGroupId != request.ClassGroupId)
        {
            if (active is not null) active.LeftAt = DateTimeOffset.UtcNow;
            AddEnrollment(student.Id, request.ClassGroupId!.Value);
        }
        await context.SaveChangesAsync(); return Ok(await BuildResponse(student.Id));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteStudent(Guid id)
    {
        var student = await context.Students.FindAsync(id); if (student is null) return NotFound();
        student.IsActive = false; student.UpdatedAt = DateTimeOffset.UtcNow; await context.SaveChangesAsync(); return NoContent();
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary() => Ok(new
    {
        totalStudents = await context.Students.CountAsync(x => x.IsActive),
        byNganh = await context.ClassEnrollments.Where(x => x.LeftAt == null && x.Student.IsActive).GroupBy(x => x.ClassGroup.Nganh).ToDictionaryAsync(x => x.Key, x => x.Count()),
        byPhanDoan = await context.ClassEnrollments.Where(x => x.LeftAt == null && x.Student.IsActive).GroupBy(x => x.ClassGroup.PhanDoan).ToDictionaryAsync(x => x.Key, x => x.Count())
    });

    private async Task<string?> Validate(StudentUpsertRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.FullName)) return "Họ tên là bắt buộc.";
        if (request.ClassGroupId is null || !await context.ClassGroups.AnyAsync(x => x.Id == request.ClassGroupId && x.IsActive)) return "Lớp không hợp lệ hoặc đã ngưng hoạt động.";
        return null;
    }
    private void AddEnrollment(Guid studentId, Guid classId) => context.ClassEnrollments.Add(new ClassEnrollment { Id = Guid.NewGuid(), StudentId = studentId, ClassGroupId = classId, EnrolledAt = DateTimeOffset.UtcNow });
    private static Student NewStudent(StudentUpsertRequest request) => new() { Id = Guid.NewGuid(), FullName = request.FullName!.Trim(), ChristianName = request.ChristianName?.Trim() ?? "", Gender = NormalizeGender(request.Gender), DateOfBirth = request.DateOfBirth, Notes = request.Notes?.Trim() ?? "", Phone = request.Phone?.Trim() ?? "", IsActive = true, CreatedAt = DateTimeOffset.UtcNow };
    private static string NormalizeGender(string? gender) => gender?.Trim().ToUpperInvariant() switch { "NỮ" or "FEMALE" => "Nữ", "NAM" or "MALE" => "Nam", _ => "" };
    private async Task<object> BuildResponse(Guid id) => (await context.Students.AsNoTracking().Where(x => x.Id == id).Select(x => new { x.Id, x.FullName, x.ChristianName, x.Gender, x.DateOfBirth, x.Notes, x.Phone, x.IsActive, currentClass = x.ClassEnrollments.Where(e => e.LeftAt == null).Select(e => new { id = e.ClassGroupId, e.ClassGroup.Name, e.ClassGroup.Nganh, e.ClassGroup.PhanDoan }).FirstOrDefault() }).SingleAsync());
}
