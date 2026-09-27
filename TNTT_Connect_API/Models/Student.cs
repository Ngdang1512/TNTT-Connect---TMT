namespace TNTT_Connect_API.Models
{
    public class Student
    {
        public Guid Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string ChristianName { get; set; } = string.Empty;
        public string Gender { get; set; } = string.Empty;
        public DateOnly? DateOfBirth { get; set; }
        public string Notes { get; set; } = string.Empty;
        public string Nganh { get; set; } = string.Empty;
        public string PhanDoan { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
        public DateTimeOffset? UpdatedAt { get; set; }
        public bool IsActive { get; set; } = true;

        public ICollection<ClassEnrollment> ClassEnrollments { get; set; } = [];
        public ICollection<GuardianStudent> GuardianStudents { get; set; } = [];
        public ICollection<QrCredential> QrCredentials { get; set; } = [];
        public ICollection<Attendance> Attendances { get; set; } = [];
        public ICollection<Score> Scores { get; set; } = [];
    }
}
