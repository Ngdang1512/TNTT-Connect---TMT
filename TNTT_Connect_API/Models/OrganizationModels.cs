namespace TNTT_Connect_API.Models;

public class AcademicYear
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public DateOnly StartsOn { get; set; }
    public DateOnly EndsOn { get; set; }
    public bool IsCurrent { get; set; }
    public ICollection<ClassGroup> Classes { get; set; } = [];
}

public class ClassGroup
{
    public Guid Id { get; set; }
    public Guid AcademicYearId { get; set; }
    public AcademicYear AcademicYear { get; set; } = null!;
    public string Name { get; set; } = string.Empty;
    public string Nganh { get; set; } = string.Empty;
    public string PhanDoan { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public ICollection<ClassAssignment> Assignments { get; set; } = [];
    public ICollection<ClassEnrollment> Enrollments { get; set; } = [];
}

public class ClassAssignment
{
    public Guid Id { get; set; }
    public Guid ClassGroupId { get; set; }
    public ClassGroup ClassGroup { get; set; } = null!;
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;
    public bool IsLeadTeacher { get; set; }
    public DateTimeOffset AssignedAt { get; set; } = DateTimeOffset.UtcNow;
}

public class ClassEnrollment
{
    public Guid Id { get; set; }
    public Guid ClassGroupId { get; set; }
    public ClassGroup ClassGroup { get; set; } = null!;
    public Guid StudentId { get; set; }
    public Student Student { get; set; } = null!;
    public DateTimeOffset EnrolledAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? LeftAt { get; set; }
}

public class Guardian
{
    public Guid Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string NormalizedPhoneNumber { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public ICollection<GuardianStudent> GuardianStudents { get; set; } = [];
    public ICollection<GuardianAccessLink> AccessLinks { get; set; } = [];
}

public class GuardianStudent
{
    public Guid GuardianId { get; set; }
    public Guardian Guardian { get; set; } = null!;
    public Guid StudentId { get; set; }
    public Student Student { get; set; } = null!;
    public string Relationship { get; set; } = string.Empty;
}

public class GuardianAccessLink
{
    public Guid Id { get; set; }
    public Guid GuardianId { get; set; }
    public Guardian Guardian { get; set; } = null!;
    public string TokenHash { get; set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? ExpiresAt { get; set; }
    public DateTimeOffset? LastUsedAt { get; set; }
    public DateTimeOffset? RevokedAt { get; set; }
}
