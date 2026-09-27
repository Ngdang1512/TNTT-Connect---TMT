using Microsoft.EntityFrameworkCore;
using TNTT_Connect_API.Models; 

namespace TNTT_Connect_API.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<UserRole> UserRoles => Set<UserRole>();
    public DbSet<UserSession> UserSessions => Set<UserSession>();
    public DbSet<OtpChallenge> OtpChallenges => Set<OtpChallenge>();
    public DbSet<Student> Students => Set<Student>();
    public DbSet<Guardian> Guardians => Set<Guardian>();
    public DbSet<GuardianStudent> GuardianStudents => Set<GuardianStudent>();
    public DbSet<GuardianAccessLink> GuardianAccessLinks => Set<GuardianAccessLink>();
    public DbSet<AcademicYear> AcademicYears => Set<AcademicYear>();
    public DbSet<ClassGroup> ClassGroups => Set<ClassGroup>();
    public DbSet<ClassAssignment> ClassAssignments => Set<ClassAssignment>();
    public DbSet<ClassEnrollment> ClassEnrollments => Set<ClassEnrollment>();
    public DbSet<QrCredential> QrCredentials => Set<QrCredential>();
    public DbSet<Attendance> Attendances => Set<Attendance>();
    public DbSet<AttendanceChange> AttendanceChanges => Set<AttendanceChange>();
    public DbSet<Score> Scores => Set<Score>();
    public DbSet<GradeBookLock> GradeBookLocks => Set<GradeBookLock>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(x => x.NormalizedUserName).IsUnique();
            entity.HasIndex(x => x.NormalizedPhoneNumber).IsUnique();
            entity.Property(x => x.UserName).HasMaxLength(100);
            entity.Property(x => x.NormalizedUserName).HasMaxLength(100);
            entity.Property(x => x.DisplayName).HasMaxLength(200);
            entity.Property(x => x.PhoneNumber).HasMaxLength(30);
            entity.Property(x => x.NormalizedPhoneNumber).HasMaxLength(30);
            entity.Property(x => x.PasswordHash).HasMaxLength(500);
        });

        modelBuilder.Entity<Role>(entity =>
        {
            entity.HasIndex(x => x.Code).IsUnique();
            entity.Property(x => x.Code).HasMaxLength(50);
            entity.Property(x => x.Name).HasMaxLength(100);
            entity.HasData(
                new Role
                {
                    Id = Guid.Parse("10000000-0000-0000-0000-000000000001"),
                    Code = SystemRoles.SuperAdmin,
                    Name = "Super Admin",
                    Description = "Chủ hệ thống, có toàn quyền quản trị."
                },
                new Role
                {
                    Id = Guid.Parse("10000000-0000-0000-0000-000000000002"),
                    Code = SystemRoles.Executive,
                    Name = "Ban Điều Hành",
                    Description = "Quản lý nghiệp vụ trong phạm vi được cấp."
                },
                new Role
                {
                    Id = Guid.Parse("10000000-0000-0000-0000-000000000003"),
                    Code = SystemRoles.Teacher,
                    Name = "Giáo Lý Viên",
                    Description = "Điểm danh và nhập điểm cho lớp được phân công."
                },
                new Role
                {
                    Id = Guid.Parse("10000000-0000-0000-0000-000000000004"),
                    Code = SystemRoles.Student,
                    Name = "Thiếu nhi",
                    Description = "Xem thông tin cá nhân, điểm và chuyên cần của mình."
                },
                new Role
                {
                    Id = Guid.Parse("10000000-0000-0000-0000-000000000005"),
                    Code = SystemRoles.Guardian,
                    Name = "Phụ huynh",
                    Description = "Xem thông tin, điểm và chuyên cần của con em được liên kết."
                });
        });

        modelBuilder.Entity<UserRole>(entity =>
        {
            entity.HasKey(x => new { x.UserId, x.RoleId });
            entity.HasOne(x => x.User).WithMany(x => x.UserRoles).HasForeignKey(x => x.UserId);
            entity.HasOne(x => x.Role).WithMany(x => x.UserRoles).HasForeignKey(x => x.RoleId);
        });

        modelBuilder.Entity<UserSession>(entity =>
        {
            entity.HasIndex(x => x.TokenHash).IsUnique();
            entity.Property(x => x.TokenHash).HasMaxLength(128);
            entity.HasOne(x => x.User).WithMany(x => x.Sessions).HasForeignKey(x => x.UserId);
        });

        modelBuilder.Entity<OtpChallenge>(entity =>
        {
            entity.HasIndex(x => new { x.Destination, x.Purpose, x.ExpiresAt });
            entity.Property(x => x.CodeHash).HasMaxLength(128);
            entity.Property(x => x.Provider).HasMaxLength(50);
        });

        modelBuilder.Entity<AcademicYear>(entity =>
        {
            entity.HasIndex(x => x.Name).IsUnique();
            entity.Property(x => x.Name).HasMaxLength(50);
        });

        modelBuilder.Entity<ClassGroup>(entity =>
        {
            entity.HasIndex(x => new { x.AcademicYearId, x.Name }).IsUnique();
            entity.Property(x => x.Name).HasMaxLength(100);
            entity.Property(x => x.Nganh).HasMaxLength(100);
            entity.Property(x => x.PhanDoan).HasMaxLength(100);
        });

        modelBuilder.Entity<ClassAssignment>()
            .HasIndex(x => new { x.ClassGroupId, x.UserId }).IsUnique();
        modelBuilder.Entity<ClassEnrollment>()
            .HasIndex(x => new { x.ClassGroupId, x.StudentId }).IsUnique();

        modelBuilder.Entity<Guardian>(entity =>
        {
            entity.HasIndex(x => x.NormalizedPhoneNumber);
            entity.Property(x => x.FullName).HasMaxLength(200);
            entity.Property(x => x.PhoneNumber).HasMaxLength(30);
            entity.Property(x => x.NormalizedPhoneNumber).HasMaxLength(30);
        });

        modelBuilder.Entity<GuardianStudent>(entity =>
        {
            entity.HasKey(x => new { x.GuardianId, x.StudentId });
            entity.HasOne(x => x.Guardian).WithMany(x => x.GuardianStudents).HasForeignKey(x => x.GuardianId);
            entity.HasOne(x => x.Student).WithMany(x => x.GuardianStudents).HasForeignKey(x => x.StudentId);
        });

        modelBuilder.Entity<GuardianAccessLink>(entity =>
        {
            entity.HasIndex(x => x.TokenHash).IsUnique();
            entity.Property(x => x.TokenHash).HasMaxLength(128);
        });

        modelBuilder.Entity<QrCredential>(entity =>
        {
            entity.HasIndex(x => x.TokenHash).IsUnique();
            entity.Property(x => x.TokenHash).HasMaxLength(128);
            entity.Property(x => x.ProtectedPayload).HasMaxLength(2000);
            entity.ToTable(table => table.HasCheckConstraint(
                "CK_QrCredential_ExactlyOneOwner",
                "(\"UserId\" IS NOT NULL AND \"StudentId\" IS NULL) OR (\"UserId\" IS NULL AND \"StudentId\" IS NOT NULL)"));
        });

        modelBuilder.Entity<Attendance>(entity =>
        {
            entity.HasIndex(x => x.ClientEventId).IsUnique();
            entity.HasIndex(x => new { x.StudentId, x.AttendanceDate, x.Kind }).IsUnique();
        });

        modelBuilder.Entity<AttendanceChange>(entity =>
        {
            entity.HasIndex(x => new { x.ClassGroupId, x.ChangedAt });
            entity.HasIndex(x => new { x.StudentId, x.ChangedAt });
            entity.HasOne(x => x.Attendance).WithMany().HasForeignKey(x => x.AttendanceId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(x => x.Student).WithMany().HasForeignKey(x => x.StudentId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(x => x.ClassGroup).WithMany().HasForeignKey(x => x.ClassGroupId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(x => x.ActorUser).WithMany().HasForeignKey(x => x.ActorUserId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Score>(entity =>
        {
            entity.Property(x => x.Subject).HasMaxLength(100);
            entity.Property(x => x.Value).HasPrecision(4, 2);
            entity.Property(x => x.Weight).HasPrecision(4, 2);
            entity.HasIndex(x => new { x.StudentId, x.ClassGroupId, x.Subject, x.Semester, x.AssessmentType }).IsUnique();
            entity.ToTable(table =>
            {
                table.HasCheckConstraint("CK_Score_Value", "\"Value\" >= 0 AND \"Value\" <= 10");
                table.HasCheckConstraint("CK_Score_Semester", "\"Semester\" IN (1, 2)");
            });
        });

        modelBuilder.Entity<GradeBookLock>()
            .HasIndex(x => new { x.ClassGroupId, x.Semester }).IsUnique();

        modelBuilder.Entity<AuditLog>(entity =>
        {
            entity.HasIndex(x => x.CreatedAt);
            entity.Property(x => x.Action).HasMaxLength(100);
            entity.Property(x => x.EntityType).HasMaxLength(100);
        });
    }
}
