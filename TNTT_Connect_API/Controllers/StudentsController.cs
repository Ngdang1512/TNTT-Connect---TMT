using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TNTT_Connect_API.Data;
using TNTT_Connect_API.Models;

namespace TNTT_Connect_API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StudentsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public StudentsController(AppDbContext context)
        {
            _context = context;
        }

        public class StudentUpsertRequest
        {
            public string? FullName { get; set; }
            public string? Nganh { get; set; }
            public string? PhanDoan { get; set; }
            public string? Phone { get; set; }
        }

        public class StudentSummaryResponse
        {
            public int TotalStudents { get; set; }
            public Dictionary<string, int> ByNganh { get; set; } = new();
            public Dictionary<string, int> ByPhanDoan { get; set; } = new();
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Student>>> GetStudents()
        {
            var students = await _context.Students
                .OrderBy(s => s.PhanDoan)
                .ThenBy(s => s.FullName)
                .ToListAsync();

            return Ok(students);
        }

        [HttpGet("{id:guid}")]
        public async Task<ActionResult<Student>> GetStudent(Guid id)
        {
            var student = await _context.Students.FindAsync(id);
            return student == null ? NotFound(new { message = "Không tìm thấy học sinh" }) : Ok(student);
        }

        [HttpPost]
        public async Task<ActionResult<Student>> CreateStudent([FromBody] StudentUpsertRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.FullName))
            {
                return BadRequest(new { message = "Họ tên không được để trống" });
            }

            var student = new Student
            {
                Id = Guid.NewGuid(),
                FullName = request.FullName.Trim(),
                Nganh = request.Nganh?.Trim() ?? string.Empty,
                PhanDoan = request.PhanDoan?.Trim() ?? string.Empty,
                Phone = request.Phone?.Trim() ?? string.Empty
            };

            _context.Students.Add(student);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetStudent), new { id = student.Id }, student);
        }

        [HttpPost("bulk")]
        public async Task<ActionResult<IEnumerable<Student>>> CreateStudentsBulk([FromBody] List<StudentUpsertRequest> requests)
        {
            if (requests.Count == 0)
            {
                return BadRequest(new { message = "Danh sách import rỗng" });
            }

            var students = requests
                .Where(r => !string.IsNullOrWhiteSpace(r.FullName))
                .Select(r => new Student
                {
                    Id = Guid.NewGuid(),
                    FullName = r.FullName!.Trim(),
                    Nganh = r.Nganh?.Trim() ?? string.Empty,
                    PhanDoan = r.PhanDoan?.Trim() ?? string.Empty,
                    Phone = r.Phone?.Trim() ?? string.Empty
                })
                .ToList();

            _context.Students.AddRange(students);
            await _context.SaveChangesAsync();

            return Ok(students);
        }

        [HttpPut("{id:guid}")]
        public async Task<IActionResult> UpdateStudent(Guid id, [FromBody] StudentUpsertRequest request)
        {
            var student = await _context.Students.FindAsync(id);
            if (student == null)
            {
                return NotFound(new { message = "Không tìm thấy học sinh" });
            }

            student.FullName = request.FullName?.Trim() ?? student.FullName;
            student.Nganh = request.Nganh?.Trim() ?? student.Nganh;
            student.PhanDoan = request.PhanDoan?.Trim() ?? student.PhanDoan;
            student.Phone = request.Phone?.Trim() ?? student.Phone;

            await _context.SaveChangesAsync();
            return Ok(student);
        }

        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> DeleteStudent(Guid id)
        {
            var student = await _context.Students.FindAsync(id);
            if (student == null)
            {
                return NotFound(new { message = "Không tìm thấy học sinh" });
            }

            _context.Students.Remove(student);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpGet("summary")]
        public async Task<ActionResult<StudentSummaryResponse>> GetSummary()
        {
            var students = await _context.Students.AsNoTracking().ToListAsync();

            var summary = new StudentSummaryResponse
            {
                TotalStudents = students.Count,
                ByNganh = students
                    .GroupBy(s => s.Nganh)
                    .ToDictionary(g => string.IsNullOrWhiteSpace(g.Key) ? "Chưa xác định" : g.Key, g => g.Count()),
                ByPhanDoan = students
                    .GroupBy(s => s.PhanDoan)
                    .ToDictionary(g => string.IsNullOrWhiteSpace(g.Key) ? "Chưa xác định" : g.Key, g => g.Count())
            };

            return Ok(summary);
        }
    }
}