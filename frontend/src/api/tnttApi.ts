export type ApiStudent = {
  id: string;
  fullName: string;
  nganh: string;
  phanDoan: string;
  phone: string;
};

export type StudentForm = {
  name: string;
  christian: string;
  cls: string;
  phone: string;
};

export type DashboardSummary = {
  totalStudents: number;
  byNganh: Record<string, number>;
  byPhanDoan: Record<string, number>;
};

const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  (window.location.hostname === "localhost" ? "http://localhost:5219/api" : "/api");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export function mapApiStudent(student: ApiStudent): StudentForm & { id: string } {
  return {
    id: student.id,
    name: student.fullName,
    christian: student.nganh,
    cls: student.phanDoan,
    phone: student.phone,
  };
}

export function toApiStudentPayload(student: StudentForm) {
  return {
    fullName: student.name,
    nganh: student.christian,
    phanDoan: student.cls,
    phone: student.phone,
  };
}

export async function getStudents() {
  const students = await request<ApiStudent[]>("/students");
  return students.map(mapApiStudent);
}

export async function getStudentsSummary() {
  return request<DashboardSummary>("/students/summary");
}

export async function createStudent(student: StudentForm) {
  const result = await request<ApiStudent>("/students", {
    method: "POST",
    body: JSON.stringify(toApiStudentPayload(student)),
  });
  return mapApiStudent(result);
}

export async function updateStudent(id: string, student: StudentForm) {
  const result = await request<ApiStudent>(`/students/${id}`, {
    method: "PUT",
    body: JSON.stringify(toApiStudentPayload(student)),
  });
  return mapApiStudent(result);
}

export async function deleteStudent(id: string) {
  await request<void>(`/students/${id}`, { method: "DELETE" });
}

export async function bulkCreateStudents(students: StudentForm[]) {
  const result = await request<ApiStudent[]>("/students/bulk", {
    method: "POST",
    body: JSON.stringify(students.map(toApiStudentPayload)),
  });
  return result.map(mapApiStudent);
}

export async function scanQrCode(qrCode: string) {
  return request<{
    message: string;
    studentName: string;
    nganh: string;
    phanDoan: string;
  }>("/attendance/scan", {
    method: "POST",
    body: JSON.stringify({ qrCode }),
  });
}
