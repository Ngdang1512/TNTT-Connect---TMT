using Microsoft.EntityFrameworkCore;
using TNTT_Connect_API.Models; 

namespace TNTT_Connect_API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        // Dòng này báo cho EF Core biết cần tạo bảng 'Students' từ class 'Student'
        public DbSet<Student> Students { get; set; }
    }
}