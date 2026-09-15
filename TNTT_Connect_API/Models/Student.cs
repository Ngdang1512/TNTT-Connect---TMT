namespace TNTT_Connect_API.Models
{
    public class Student
    {
        public Guid Id { get; set; } // Mã UUID để in ra mã QR
        public string FullName { get; set; } = string.Empty;
        public string Nganh { get; set; } = string.Empty; // Ví dụ: Ấu, Thiếu, Nghĩa
        public string PhanDoan { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
    }
}