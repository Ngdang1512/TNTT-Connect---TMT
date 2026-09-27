using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using TNTT_Connect_API.Configuration;
using TNTT_Connect_API.Data;
using TNTT_Connect_API.Models;
using TNTT_Connect_API.Security;

namespace TNTT_Connect_API.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController(
    AppDbContext dbContext,
    IPasswordHasher<User> passwordHasher,
    IOptions<AuthenticationOptions> authenticationOptions) : ControllerBase
{
    public sealed record LoginRequest(string UserName, string Password);
    public sealed record ChangePasswordRequest(string CurrentPassword, string NewPassword);

    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var normalizedUserName = request.UserName.Trim().ToUpperInvariant();
        var user = await dbContext.Users
            .Include(x => x.UserRoles)
                .ThenInclude(x => x.Role)
            .SingleOrDefaultAsync(x => x.NormalizedUserName == normalizedUserName);

        if (user is null || user.Status != UserStatus.Active ||
            passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password) ==
            PasswordVerificationResult.Failed)
        {
            return Unauthorized(new { message = "Tên đăng nhập hoặc mật khẩu không đúng." });
        }

        var now = DateTimeOffset.UtcNow;
        var options = authenticationOptions.Value;
        var rawToken = SessionToken.Create();
        var session = new UserSession
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            TokenHash = SessionToken.Hash(rawToken),
            DeviceName = Request.Headers.UserAgent.ToString()[..Math.Min(Request.Headers.UserAgent.ToString().Length, 250)],
            CreatedAt = now,
            LastSeenAt = now,
            ExpiresAt = now.AddHours(options.SessionHours)
        };

        user.LastLoginAt = now;
        dbContext.UserSessions.Add(session);
        dbContext.AuditLogs.Add(new AuditLog
        {
            Id = Guid.NewGuid(),
            ActorUserId = user.Id,
            Action = "AUTH.LOGIN",
            EntityType = nameof(UserSession),
            EntityId = session.Id.ToString(),
            CreatedAt = now
        });
        await dbContext.SaveChangesAsync();

        Response.Cookies.Append(options.CookieName, rawToken, BuildCookieOptions(options, session.ExpiresAt));
        return Ok(ToCurrentUser(user));
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await dbContext.Users
            .Include(x => x.UserRoles)
                .ThenInclude(x => x.Role)
            .SingleAsync(x => x.Id == userId);
        return Ok(ToCurrentUser(user));
    }

    [Authorize]
    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        var sessionId = Guid.Parse(User.FindFirstValue("session_id")!);
        var session = await dbContext.UserSessions.FindAsync(sessionId);
        if (session is not null && session.RevokedAt is null)
        {
            session.RevokedAt = DateTimeOffset.UtcNow;
            dbContext.AuditLogs.Add(new AuditLog
            {
                Id = Guid.NewGuid(),
                ActorUserId = session.UserId,
                Action = "AUTH.LOGOUT",
                EntityType = nameof(UserSession),
                EntityId = session.Id.ToString(),
                CreatedAt = DateTimeOffset.UtcNow
            });
            await dbContext.SaveChangesAsync();
        }

        var options = authenticationOptions.Value;
        Response.Cookies.Delete(options.CookieName, BuildCookieOptions(options, DateTimeOffset.UtcNow));
        return NoContent();
    }

    [Authorize]
    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword(ChangePasswordRequest request)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var sessionId = Guid.Parse(User.FindFirstValue("session_id")!);
        var user = await dbContext.Users
            .Include(x => x.UserRoles).ThenInclude(x => x.Role)
            .SingleAsync(x => x.Id == userId);

        if (passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.CurrentPassword) == PasswordVerificationResult.Failed)
            return BadRequest(new { message = "Mật khẩu hiện tại không đúng." });
        if (request.NewPassword.Length < 12)
            return BadRequest(new { message = "Mật khẩu mới phải có ít nhất 12 ký tự." });
        if (request.CurrentPassword == request.NewPassword)
            return BadRequest(new { message = "Mật khẩu mới phải khác mật khẩu hiện tại." });

        user.PasswordHash = passwordHasher.HashPassword(user, request.NewPassword);
        user.MustChangePassword = false;
        var now = DateTimeOffset.UtcNow;
        await dbContext.UserSessions
            .Where(x => x.UserId == userId && x.Id != sessionId && x.RevokedAt == null)
            .ExecuteUpdateAsync(setters => setters.SetProperty(x => x.RevokedAt, now));
        dbContext.AuditLogs.Add(new AuditLog
        {
            Id = Guid.NewGuid(), ActorUserId = userId, Action = "AUTH.PASSWORD_CHANGED",
            EntityType = nameof(User), EntityId = userId.ToString(), CreatedAt = now
        });
        await dbContext.SaveChangesAsync();
        return Ok(ToCurrentUser(user));
    }

    private static object ToCurrentUser(User user) => new
    {
        id = user.Id,
        userName = user.UserName,
        displayName = user.DisplayName,
        mustChangePassword = user.MustChangePassword,
        roles = user.UserRoles.Select(x => x.Role.Code).OrderBy(x => x).ToArray()
    };

    private static CookieOptions BuildCookieOptions(AuthenticationOptions options, DateTimeOffset expires) => new()
    {
        HttpOnly = true,
        Secure = options.RequireSecureCookie,
        SameSite = SameSiteMode.Strict,
        Path = "/",
        Expires = expires,
        IsEssential = true
    };
}
