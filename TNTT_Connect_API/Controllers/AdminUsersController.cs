using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TNTT_Connect_API.Data;
using TNTT_Connect_API.Models;

namespace TNTT_Connect_API.Controllers;

[ApiController]
[Route("api/admin/users")]
[Authorize(Roles = SystemRoles.SuperAdmin)]
public sealed class AdminUsersController(AppDbContext dbContext, IPasswordHasher<User> passwordHasher) : ControllerBase
{
    private static readonly string[] AssignableRoles = [SystemRoles.Executive, SystemRoles.Teacher, SystemRoles.Student, SystemRoles.Guardian];
    public sealed record CreateUserRequest(string UserName, string DisplayName, string? PhoneNumber, string Role, string Password);
    public sealed record UpdateUserRequest(string DisplayName, string? PhoneNumber, string Role, UserStatus Status);
    public sealed record SetPasswordRequest(string Password);

    [HttpGet]
    public async Task<IActionResult> GetUsers() => Ok(await dbContext.Users.AsNoTracking()
        .OrderBy(x => x.DisplayName)
        .Select(x => new { x.Id, x.UserName, x.DisplayName, x.PhoneNumber, x.Status, roles = x.UserRoles.Select(r => r.Role.Code).OrderBy(code => code).ToArray(), x.CreatedAt, x.LastLoginAt })
        .ToListAsync());

    [HttpPost]
    public async Task<IActionResult> CreateUser(CreateUserRequest request)
    {
        var roleCode = NormalizeRole(request.Role);
        if (roleCode is null) return BadRequest(new { message = "Vai trò không hợp lệ." });
        if (string.IsNullOrWhiteSpace(request.UserName) || string.IsNullOrWhiteSpace(request.DisplayName)) return BadRequest(new { message = "Tên đăng nhập và họ tên là bắt buộc." });
        var passwordError = ValidatePassword(request.Password); if (passwordError is not null) return BadRequest(new { message = passwordError });
        var normalizedUserName = request.UserName.Trim().ToUpperInvariant();
        if (await dbContext.Users.AnyAsync(x => x.NormalizedUserName == normalizedUserName)) return Conflict(new { message = "Tên đăng nhập đã tồn tại." });
        var normalizedPhone = NormalizePhone(request.PhoneNumber);
        if (normalizedPhone is not null && await dbContext.Users.AnyAsync(x => x.NormalizedPhoneNumber == normalizedPhone)) return Conflict(new { message = "Số điện thoại đã được sử dụng." });

        var role = await dbContext.Roles.SingleAsync(x => x.Code == roleCode);
        var user = new User { Id = Guid.NewGuid(), UserName = request.UserName.Trim(), NormalizedUserName = normalizedUserName, DisplayName = request.DisplayName.Trim(), PhoneNumber = NormalizeOptional(request.PhoneNumber), NormalizedPhoneNumber = normalizedPhone, Status = UserStatus.Active, MustChangePassword = false, CreatedAt = DateTimeOffset.UtcNow };
        user.PasswordHash = passwordHasher.HashPassword(user, request.Password);
        user.UserRoles.Add(new UserRole { UserId = user.Id, RoleId = role.Id, GrantedAt = DateTimeOffset.UtcNow, GrantedByUserId = ActorId });
        dbContext.Users.Add(user); AddAudit("ADMIN.USER_CREATED", user.Id, new { role = roleCode }); await dbContext.SaveChangesAsync();
        return CreatedAtAction(nameof(GetUsers), new { id = user.Id }, new { user = ToResponse(user, roleCode) });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateUser(Guid id, UpdateUserRequest request)
    {
        var roleCode = NormalizeRole(request.Role); if (roleCode is null) return BadRequest(new { message = "Vai trò không hợp lệ." });
        if (id == ActorId) return BadRequest(new { message = "Không thể sửa vai trò hoặc trạng thái của chính Super Admin." });
        var user = await dbContext.Users.Include(x => x.UserRoles).ThenInclude(x => x.Role).SingleOrDefaultAsync(x => x.Id == id); if (user is null) return NotFound();
        if (user.UserRoles.Any(x => x.Role.Code == SystemRoles.SuperAdmin)) return BadRequest(new { message = "Không thể thay đổi tài khoản Super Admin." });
        var normalizedPhone = NormalizePhone(request.PhoneNumber);
        if (normalizedPhone is not null && await dbContext.Users.AnyAsync(x => x.Id != id && x.NormalizedPhoneNumber == normalizedPhone)) return Conflict(new { message = "Số điện thoại đã được sử dụng." });
        var role = await dbContext.Roles.SingleAsync(x => x.Code == roleCode);
        user.DisplayName = request.DisplayName.Trim(); user.PhoneNumber = NormalizeOptional(request.PhoneNumber); user.NormalizedPhoneNumber = normalizedPhone; user.Status = request.Status;
        dbContext.UserRoles.RemoveRange(user.UserRoles); user.UserRoles = [new UserRole { UserId = user.Id, RoleId = role.Id, GrantedAt = DateTimeOffset.UtcNow, GrantedByUserId = ActorId }];
        if (request.Status != UserStatus.Active) RevokeSessions(user.Id);
        AddAudit("ADMIN.USER_UPDATED", user.Id, new { role = roleCode, status = request.Status.ToString() }); await dbContext.SaveChangesAsync(); return Ok(ToResponse(user, roleCode));
    }

    [HttpPost("{id:guid}/password")]
    public async Task<IActionResult> SetPassword(Guid id, SetPasswordRequest request)
    {
        if (id == ActorId) return BadRequest(new { message = "Hãy dùng chức năng đổi mật khẩu cá nhân cho Super Admin." });
        var passwordError = ValidatePassword(request.Password); if (passwordError is not null) return BadRequest(new { message = passwordError });
        var user = await dbContext.Users.Include(x => x.UserRoles).ThenInclude(x => x.Role).SingleOrDefaultAsync(x => x.Id == id); if (user is null) return NotFound();
        if (user.UserRoles.Any(x => x.Role.Code == SystemRoles.SuperAdmin)) return BadRequest(new { message = "Không thể đặt lại mật khẩu Super Admin tại đây." });
        user.PasswordHash = passwordHasher.HashPassword(user, request.Password); user.MustChangePassword = false; RevokeSessions(user.Id);
        AddAudit("ADMIN.USER_PASSWORD_SET", user.Id, null); await dbContext.SaveChangesAsync(); return NoContent();
    }

    private Guid ActorId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private static string? NormalizeRole(string role) => AssignableRoles.Contains(role.Trim().ToUpperInvariant()) ? role.Trim().ToUpperInvariant() : null;
    private static string? NormalizeOptional(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    private static string? NormalizePhone(string? value) => string.IsNullOrWhiteSpace(value) ? null : new string(value.Where(char.IsDigit).ToArray());
    private static string? ValidatePassword(string? password) => string.IsNullOrWhiteSpace(password) || password.Length < 8 ? "Mật khẩu phải có ít nhất 8 ký tự." : null;
    private void RevokeSessions(Guid userId) { var now = DateTimeOffset.UtcNow; foreach (var session in dbContext.UserSessions.Where(x => x.UserId == userId && x.RevokedAt == null)) session.RevokedAt = now; }
    private void AddAudit(string action, Guid entityId, object? detail) => dbContext.AuditLogs.Add(new AuditLog { Id = Guid.NewGuid(), ActorUserId = ActorId, Action = action, EntityType = nameof(User), EntityId = entityId.ToString(), DetailJson = detail is null ? null : System.Text.Json.JsonSerializer.Serialize(detail), CreatedAt = DateTimeOffset.UtcNow });
    private static object ToResponse(User user, string role) => new { user.Id, user.UserName, user.DisplayName, user.PhoneNumber, user.Status, roles = new[] { role }, user.CreatedAt, user.LastLoginAt };
}
