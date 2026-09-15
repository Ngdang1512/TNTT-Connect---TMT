import * as XLSX from "xlsx";

interface StudentData {
  id: string;
  name: string;
  christian: string;
  cls: string;
  phone: string;
}

const CLASS_MAPPING: Record<string, string> = {
  // ẤU NHI (mầm non)
  "RƯỚC LỄ 1A": "Chiên Con 1A",
  "RƯỚC LỄ 1B": "Chiên Con 1B",
  "RƯỚC LỄ 1C": "Chiên Con 1C",
  "RƯỚC LỄ 2A": "Chiên Con 2A",
  "RƯỚC LỄ 2B": "Chiên Con 2B",
  "RƯỚC LỄ 2C": "Chiên Con 2C",

  // THIẾU NHI
  "THÊM SỨC 1A": "Thiếu Nhi 1A",
  "THÊM SỨC 1B": "Thiếu Nhi 1B",
  "THÊM SỨC 2A": "Thiếu Nhi 2A",
  "THÊM SỨC 2B": "Thiếu Nhi 2B",

  // NGHĨA SĨ
  "BAO ĐỒNG 1A": "Nghĩa Sĩ 1A",
  "BAO ĐỒNG 1B": "Nghĩa Sĩ 1B",
  "BAO ĐỒNG 2": "Nghĩa Sĩ 2",
  "BAO ĐỒNG 3": "Nghĩa Sĩ 3",

  // HIỆP SĨ
  "BAO ĐỒNG 4": "Hiệp Sĩ 4",
  "VÀO ĐỜI 1": "Hiệp Sĩ Vào Đời 1",
  "VÀO ĐỜI 2": "Hiệp Sĩ Vào Đời 2",
};

export function parseExcelFile(file: File): Promise<StudentData[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json<any>(worksheet);

        const students = rows
          .filter((row) => row["STT"] && row["Họ và tên"]) // Filter dòng có dữ liệu
          .map((row, index) => {
            // Extract class name from filename or use first column
            let className = row["Lớp"] || row["Class"] || "Chưa xác định";

            // Try to match class name
            for (const [pattern, mapped] of Object.entries(CLASS_MAPPING)) {
              if (className.includes(pattern) || file.name.includes(pattern)) {
                className = mapped;
                break;
              }
            }

            return {
              id: `QR-${String(Date.now()).slice(-6)}-${index}`,
              name: (row["Họ và tên"] || "").trim(),
              christian: (row["Tên Thánh"] || row["Tên Công Giáo"] || "").trim(),
              cls: className,
              phone: (row["SĐT"] || row["Điện thoại"] || "").trim() || "0000000000",
            };
          });

        resolve(students);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsArrayBuffer(file);
  });
}

export async function importMultipleFiles(files: File[]): Promise<StudentData[]> {
  const allStudents: StudentData[] = [];
  const seen = new Set<string>();

  for (const file of files) {
    const students = await parseExcelFile(file);
    for (const student of students) {
      const key = `${student.name}-${student.cls}`;
      if (!seen.has(key)) {
        seen.add(key);
        allStudents.push(student);
      }
    }
  }

  return allStudents;
}
