namespace TNTT_Connect_API.Models;

public enum QrOwnerType { User = 0, Student = 1 }
public enum QrPurpose { StaffIdentity = 0, StudentAttendance = 1 }

public class QrCredential
{
    public Guid Id { get; set; }
    public QrOwnerType OwnerType { get; set; }
    public QrPurpose Purpose { get; set; }
    public Guid? UserId { get; set; }
    public User? User { get; set; }
    public Guid? StudentId { get; set; }
    public Student? Student { get; set; }
    public string TokenHash { get; set; } = string.Empty;
    public string? ProtectedPayload { get; set; }
    public DateTimeOffset IssuedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? LastUsedAt { get; set; }
    public DateTimeOffset? RevokedAt { get; set; }
}

public enum AttendanceKind { Mass = 0, Class = 1 }
public enum AttendanceStatus { Present = 0, Absent = 1, Excused = 2, Late = 3 }
public enum AttendanceSource { Qr = 0, Manual = 1, OfflineSync = 2 }

public class Attendance
{
    public Guid Id { get; set; }
    public Guid StudentId { get; set; }
    public Student Student { get; set; } = null!;
    public Guid ClassGroupId { get; set; }
    public ClassGroup ClassGroup { get; set; } = null!;
    public Guid RecordedByUserId { get; set; }
    public User RecordedByUser { get; set; } = null!;
    public Guid ClientEventId { get; set; }
    public DateOnly AttendanceDate { get; set; }
    public AttendanceKind Kind { get; set; }
    public AttendanceStatus Status { get; set; }
    public AttendanceSource Source { get; set; }
    public DateTimeOffset OccurredAt { get; set; }
    public DateTimeOffset ReceivedAt { get; set; } = DateTimeOffset.UtcNow;
}

public class AttendanceChange
{
    public Guid Id { get; set; }
    public Guid AttendanceId { get; set; }
    public Attendance Attendance { get; set; } = null!;
    public Guid StudentId { get; set; }
    public Student Student { get; set; } = null!;
    public Guid ClassGroupId { get; set; }
    public ClassGroup ClassGroup { get; set; } = null!;
    public Guid ActorUserId { get; set; }
    public User ActorUser { get; set; } = null!;
    public AttendanceStatus? PreviousStatus { get; set; }
    public AttendanceStatus NewStatus { get; set; }
    public AttendanceSource Source { get; set; }
    public bool IsDuplicate { get; set; }
    public DateTimeOffset ChangedAt { get; set; } = DateTimeOffset.UtcNow;
}

public enum AssessmentType { Oral = 0, FifteenMinutes = 1, OnePeriod = 2, Exam = 3 }

public class Score
{
    public Guid Id { get; set; }
    public Guid StudentId { get; set; }
    public Student Student { get; set; } = null!;
    public Guid ClassGroupId { get; set; }
    public ClassGroup ClassGroup { get; set; } = null!;
    public Guid EnteredByUserId { get; set; }
    public User EnteredByUser { get; set; } = null!;
    public string Subject { get; set; } = "Giáo lý";
    public int Semester { get; set; }
    public AssessmentType AssessmentType { get; set; }
    public decimal Value { get; set; }
    public decimal Weight { get; set; } = 1;
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? UpdatedAt { get; set; }
}

public class GradeBookLock
{
    public Guid Id { get; set; }
    public Guid ClassGroupId { get; set; }
    public ClassGroup ClassGroup { get; set; } = null!;
    public int Semester { get; set; }
    public bool IsLocked { get; set; }
    public DateTimeOffset? LockedAt { get; set; }
    public Guid? LockedByUserId { get; set; }
}

public class AuditLog
{
    public Guid Id { get; set; }
    public Guid? ActorUserId { get; set; }
    public string Action { get; set; } = string.Empty;
    public string EntityType { get; set; } = string.Empty;
    public string? EntityId { get; set; }
    public string? DetailJson { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}
