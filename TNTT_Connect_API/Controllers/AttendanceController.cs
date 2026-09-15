using Microsoft.AspNetCore.Mvc;
using TNTT_Connect_API.Data;

namespace TNTT_Connect_API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AttendanceController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AttendanceController(AppDbContext context)
        {
            _context = context;
        }

        // Tạo một class nhỏ để đón nhận chuỗi mã QR từ React gửi lên
        public class QrRequest
        {
            public string QrCode { get; set; } = string.Empty;
        }

        [HttpPost("scan")]
        public async Task<IActionResult> Scan([FromBody] QrRequest request)
        {
            // 1. Kiểm tra xem mã quét được có đúng chuẩn UUID không
            if (!Guid.TryParse(request.QrCode, out Guid studentId))
            {
                return BadRequest(new { message = "Mã QR không hợp lệ!" });
            }

            // 2. Truy vấn Database xem có Thiếu nhi nào khớp mã này không
            var student = await _context.Students.FindAsync(studentId);
            
            if (student == null)
            {
                return NotFound(new { message = "Không tìm thấy thông tin Thiếu nhi trong hệ thống!" });
            }

            // 3. Trả về thông tin Thiếu nhi nếu điểm danh thành công
            return Ok(new 
            { 
                message = "Điểm danh thành công!", 
                studentName = student.FullName,
                nganh = student.Nganh,
                phanDoan = student.PhanDoan
            });
        }
    }
}