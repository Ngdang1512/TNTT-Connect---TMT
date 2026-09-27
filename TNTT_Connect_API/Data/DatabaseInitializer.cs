using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using TNTT_Connect_API.Configuration;
using TNTT_Connect_API.Models;

namespace TNTT_Connect_API.Data;

public sealed class DatabaseInitializer(
    AppDbContext dbContext,
    IOptions<BootstrapAdminOptions> adminOptions,
    IPasswordHasher<User> passwordHasher,
    ILogger<DatabaseInitializer> logger)
{
    private static readonly Guid SuperAdminRoleId =
        Guid.Parse("10000000-0000-0000-0000-000000000001");

    public async Task InitializeAsync(CancellationToken cancellationToken = default)
    {
        await dbContext.Database.MigrateAsync(cancellationToken);

        if (await dbContext.UserRoles.AnyAsync(
                x => x.RoleId == SuperAdminRoleId,
                cancellationToken))
        {
            return;
        }

        var options = adminOptions.Value;
        ValidateBootstrapOptions(options);
        var normalizedUserName = Normalize(options.UserName);
        var existingUser = await dbContext.Users.SingleOrDefaultAsync(
            x => x.NormalizedUserName == normalizedUserName,
            cancellationToken);

        var superAdmin = existingUser ?? new User
        {
            Id = Guid.NewGuid(),
            UserName = options.UserName.Trim(),
            NormalizedUserName = normalizedUserName,
            DisplayName = options.DisplayName.Trim(),
            PhoneNumber = NormalizeOptional(options.PhoneNumber),
            NormalizedPhoneNumber = NormalizePhone(options.PhoneNumber),
            Status = UserStatus.Active,
            MustChangePassword = false,
            CreatedAt = DateTimeOffset.UtcNow
        };

        if (existingUser is null)
        {
            superAdmin.PasswordHash = passwordHasher.HashPassword(superAdmin, options.Password);
            dbContext.Users.Add(superAdmin);
        }

        dbContext.UserRoles.Add(new UserRole
        {
            UserId = superAdmin.Id,
            RoleId = SuperAdminRoleId,
            GrantedAt = DateTimeOffset.UtcNow
        });
        dbContext.AuditLogs.Add(new AuditLog
        {
            Id = Guid.NewGuid(),
            ActorUserId = superAdmin.Id,
            Action = "SYSTEM.BOOTSTRAP_SUPER_ADMIN",
            EntityType = nameof(User),
            EntityId = superAdmin.Id.ToString(),
            CreatedAt = DateTimeOffset.UtcNow
        });

        await dbContext.SaveChangesAsync(cancellationToken);
        logger.LogInformation("Super Admin account {UserName} was bootstrapped.", superAdmin.UserName);
    }

    private static void ValidateBootstrapOptions(BootstrapAdminOptions options)
    {
        if (string.IsNullOrWhiteSpace(options.UserName))
            throw new InvalidOperationException("BootstrapAdmin:UserName is required until the first Super Admin is created.");
        if (string.IsNullOrWhiteSpace(options.DisplayName))
            throw new InvalidOperationException("BootstrapAdmin:DisplayName is required.");
        if (options.Password.Length < 12)
            throw new InvalidOperationException("BootstrapAdmin:Password must contain at least 12 characters.");
    }

    private static string Normalize(string value) => value.Trim().ToUpperInvariant();
    private static string? NormalizeOptional(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    private static string? NormalizePhone(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;
        var digits = new string(value.Where(char.IsDigit).ToArray());
        return string.IsNullOrEmpty(digits) ? null : digits;
    }
}
