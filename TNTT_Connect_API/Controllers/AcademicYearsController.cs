using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TNTT_Connect_API.Data;
using TNTT_Connect_API.Models;

namespace TNTT_Connect_API.Controllers;

[ApiController]
[Route("api/academic-years")]
[Authorize(Roles = "SUPER_ADMIN,EXECUTIVE")]
public sealed class AcademicYearsController(AppDbContext dbContext) : ControllerBase
{
    public sealed record SaveAcademicYearRequest(string Name, DateOnly StartsOn, DateOnly EndsOn, bool IsCurrent);

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await dbContext.AcademicYears.AsNoTracking()
        .OrderByDescending(x => x.StartsOn)
        .Select(x => new { x.Id, x.Name, x.StartsOn, x.EndsOn, x.IsCurrent, classCount = x.Classes.Count })
        .ToListAsync());

    [HttpPost]
    [Authorize(Roles = "SUPER_ADMIN,EXECUTIVE")]
    public async Task<IActionResult> Create(SaveAcademicYearRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name) || request.EndsOn <= request.StartsOn)
            return BadRequest(new { message = "Tên hoặc thời gian năm học không hợp lệ." });
        if (await dbContext.AcademicYears.AnyAsync(x => x.Name == request.Name.Trim()))
            return Conflict(new { message = "Năm học đã tồn tại." });
        if (request.IsCurrent) await ClearCurrentYear();
        var year = new AcademicYear { Id = Guid.NewGuid(), Name = request.Name.Trim(), StartsOn = request.StartsOn, EndsOn = request.EndsOn, IsCurrent = request.IsCurrent };
        dbContext.AcademicYears.Add(year); AddAudit("ACADEMIC_YEAR.CREATED", year.Id); await dbContext.SaveChangesAsync();
        return Ok(new { year.Id, year.Name, year.StartsOn, year.EndsOn, year.IsCurrent, classCount = 0 });
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "SUPER_ADMIN,EXECUTIVE")]
    public async Task<IActionResult> Update(Guid id, SaveAcademicYearRequest request)
    {
        var year = await dbContext.AcademicYears.FindAsync(id); if (year is null) return NotFound();
        if (string.IsNullOrWhiteSpace(request.Name) || request.EndsOn <= request.StartsOn) return BadRequest(new { message = "Dữ liệu không hợp lệ." });
        if (request.IsCurrent) await ClearCurrentYear(id);
        year.Name = request.Name.Trim(); year.StartsOn = request.StartsOn; year.EndsOn = request.EndsOn; year.IsCurrent = request.IsCurrent;
        AddAudit("ACADEMIC_YEAR.UPDATED", year.Id); await dbContext.SaveChangesAsync(); return NoContent();
    }

    private async Task ClearCurrentYear(Guid? except = null) => await dbContext.AcademicYears
        .Where(x => x.IsCurrent && x.Id != except)
        .ExecuteUpdateAsync(setters => setters.SetProperty(x => x.IsCurrent, false));
    private void AddAudit(string action, Guid id) => dbContext.AuditLogs.Add(new AuditLog { Id = Guid.NewGuid(), ActorUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!), Action = action, EntityType = nameof(AcademicYear), EntityId = id.ToString(), CreatedAt = DateTimeOffset.UtcNow });
}
