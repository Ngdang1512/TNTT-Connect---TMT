using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using TNTT_Connect_API.Configuration;
using TNTT_Connect_API.Data;
using TNTT_Connect_API.Models;

namespace TNTT_Connect_API.Security;

public sealed class SessionAuthenticationHandler(
    IOptionsMonitor<AuthenticationSchemeOptions> schemeOptions,
    ILoggerFactory logger,
    UrlEncoder encoder,
    AppDbContext dbContext,
    IOptions<Configuration.AuthenticationOptions> authenticationOptions)
    : AuthenticationHandler<AuthenticationSchemeOptions>(schemeOptions, logger, encoder)
{
    public const string SchemeName = "TnttSession";

    protected override async Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        var options = authenticationOptions.Value;
        if (!Request.Cookies.TryGetValue(options.CookieName, out var rawToken) ||
            string.IsNullOrWhiteSpace(rawToken))
        {
            return AuthenticateResult.NoResult();
        }

        var tokenHash = SessionToken.Hash(rawToken);
        var now = DateTimeOffset.UtcNow;
        var session = await dbContext.UserSessions
            .Include(x => x.User)
                .ThenInclude(x => x.UserRoles)
                .ThenInclude(x => x.Role)
            .SingleOrDefaultAsync(x => x.TokenHash == tokenHash, Context.RequestAborted);

        if (session is null || session.RevokedAt is not null || session.ExpiresAt <= now ||
            session.User.Status != UserStatus.Active)
        {
            return AuthenticateResult.Fail("Session is invalid or expired.");
        }

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, session.UserId.ToString()),
            new(ClaimTypes.Name, session.User.UserName),
            new("display_name", session.User.DisplayName),
            new("session_id", session.Id.ToString())
        };
        claims.AddRange(session.User.UserRoles.Select(x => new Claim(ClaimTypes.Role, x.Role.Code)));

        if (session.LastSeenAt is null || session.LastSeenAt < now.AddMinutes(-5))
        {
            session.LastSeenAt = now;
            await dbContext.SaveChangesAsync(Context.RequestAborted);
        }

        var identity = new ClaimsIdentity(claims, SchemeName);
        var principal = new ClaimsPrincipal(identity);
        return AuthenticateResult.Success(new AuthenticationTicket(principal, SchemeName));
    }
}
