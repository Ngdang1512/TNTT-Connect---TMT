namespace TNTT_Connect_API.Models;

public enum UserStatus
{
    Pending = 0,
    Active = 1,
    Suspended = 2,
    Disabled = 3
}

public static class SystemRoles
{
    public const string SuperAdmin = "SUPER_ADMIN";
    public const string Executive = "EXECUTIVE";
    public const string Teacher = "TEACHER";
    public const string Student = "STUDENT";
    public const string Guardian = "GUARDIAN";
}

public class User
{
    public Guid Id { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string NormalizedUserName { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }
    public string? NormalizedPhoneNumber { get; set; }
    public string PasswordHash { get; set; } = string.Empty;
    public bool MustChangePassword { get; set; }
    public UserStatus Status { get; set; } = UserStatus.Pending;
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? LastLoginAt { get; set; }

    public ICollection<UserRole> UserRoles { get; set; } = [];
    public ICollection<ClassAssignment> ClassAssignments { get; set; } = [];
    public ICollection<QrCredential> QrCredentials { get; set; } = [];
    public ICollection<UserSession> Sessions { get; set; } = [];
}

public class Role
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public ICollection<UserRole> UserRoles { get; set; } = [];
}

public class UserRole
{
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;
    public Guid RoleId { get; set; }
    public Role Role { get; set; } = null!;
    public DateTimeOffset GrantedAt { get; set; } = DateTimeOffset.UtcNow;
    public Guid? GrantedByUserId { get; set; }
}

public class UserSession
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;
    public string TokenHash { get; set; } = string.Empty;
    public string? DeviceName { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset ExpiresAt { get; set; }
    public DateTimeOffset? LastSeenAt { get; set; }
    public DateTimeOffset? RevokedAt { get; set; }
    public Guid? RevokedByUserId { get; set; }
}

public enum OtpPurpose
{
    DeviceVerification = 0,
    AccountRecovery = 1,
    GuardianDeviceLink = 2
}

public class OtpChallenge
{
    public Guid Id { get; set; }
    public Guid? UserId { get; set; }
    public string Destination { get; set; } = string.Empty;
    public string CodeHash { get; set; } = string.Empty;
    public OtpPurpose Purpose { get; set; }
    public string Provider { get; set; } = "DEMO";
    public int FailedAttempts { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset ExpiresAt { get; set; }
    public DateTimeOffset? ConsumedAt { get; set; }
}
