import * as XLSX from "xlsx";

export interface StudentData {
  id: string; name: string; christian: string; gender: string; dateOfBirth: string;
  notes: string; cls: string; phone: string;
}

const text = (value: unknown) => String(value ?? "").trim().replace(/\s+/g, " ");
const normalized = (value: unknown) => text(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();

function excelDate(value: unknown): string {
  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);
    return parsed ? `${parsed.y}-${String(parsed.m).padStart(2, "0")}-${String(parsed.d).padStart(2, "0")}` : "";
  }
  const match = text(value).match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
  return match ? `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}` : "";
}

function classFromFile(fileName: string, heading: string): string {
  const source = normalized(`${fileName} ${heading}`);
  const match = source.match(/(KHAI TAM|RUOC LE|THEM SUC|BAO DONG|VAO DOI|CHIEN CON|AU NHI|THIEU NHI|NGHIA SI|HIEP SI)\s*(\d+[A-Z]?)/);
  if (!match) return "";
  const labels: Record<string, string> = {
    "KHAI TAM": "Khai Tâm", "RUOC LE": "Rước Lễ", "THEM SUC": "Thêm Sức", "BAO DONG": "Bao Đồng",
    "VAO DOI": "Vào Đời", "CHIEN CON": "Chiên Con", "AU NHI": "Ấu Nhi", "THIEU NHI": "Thiếu Nhi",
    "NGHIA SI": "Nghĩa Sĩ", "HIEP SI": "Hiệp Sĩ",
  };
  return `${labels[match[1]]} ${match[2]}`;
}

export function parseExcelFile(file: File): Promise<StudentData[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const workbook = XLSX.read(event.target?.result, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: "", raw: true });
        const headerIndex = rows.findIndex(row => row.some(cell => normalized(cell) === "STT"));
        if (headerIndex < 0) throw new Error("Không tìm thấy dòng tiêu đề STT.");
        const headers = rows[headerIndex].map(normalized);
        const col = (...names: string[]) => headers.findIndex(h => names.includes(h));
        const sttCol = col("STT"), christianCol = col("TEN THANH", "TEN CONG GIAO"), fullNameCol = col("HO VA TEN");
        const surnameCol = col("HO"), givenNameCol = col("TEN"), femaleCol = col("NU"), genderCol = col("GIOI TINH");
        const birthCol = col("NGAY SINH"), notesCol = col("GHI CHU"), phoneCol = col("SDT", "DIEN THOAI", "SDT PHU HUYNH"), classCol = col("LOP");
        const detectedClass = classFromFile(file.name, text(rows[0]?.[0]));
        const students = rows.slice(headerIndex + 1).flatMap((row, index) => {
          if (!text(row[sttCol])) return [];
          const name = fullNameCol >= 0 ? text(row[fullNameCol]) : text(`${text(row[surnameCol])} ${text(row[givenNameCol])}`);
          if (!name) return [];
          return [{ id: `IMPORT-${Date.now()}-${index}`, name, christian: christianCol >= 0 ? text(row[christianCol]) : "",
            gender: genderCol >= 0 ? text(row[genderCol]) : (femaleCol >= 0 && text(row[femaleCol]) ? "Nữ" : "Nam"),
            dateOfBirth: birthCol >= 0 ? excelDate(row[birthCol]) : "", notes: notesCol >= 0 ? text(row[notesCol]) : "",
            cls: classCol >= 0 ? text(row[classCol]) || detectedClass : detectedClass, phone: phoneCol >= 0 ? text(row[phoneCol]) : "" }];
        });
        if (!students.length) throw new Error("Không có hồ sơ thiếu nhi hợp lệ trong file.");
        resolve(students);
      } catch (error) { reject(error); }
    };
    reader.onerror = () => reject(new Error("Không thể đọc file."));
    reader.readAsArrayBuffer(file);
  });
}

export async function importMultipleFiles(files: File[]): Promise<StudentData[]> {
  const all = (await Promise.all(files.map(parseExcelFile))).flat();
  return all.filter((student, index) => all.findIndex(item => `${item.name}|${item.cls}` === `${student.name}|${student.cls}`) === index);
}
