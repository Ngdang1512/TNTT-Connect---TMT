export type ApiStudent = {
  id: string;
  fullName: string;
  christianName: string;
  gender: string;
  dateOfBirth?: string;
  notes: string;
  phone: string;
  isActive: boolean;
  currentClass?: { id: string; name: string; nganh: string; phanDoan: string };
};

export type StudentForm = {
  name: string;
  christian: string;
  gender?: string;
  dateOfBirth?: string;
  notes?: string;
  cls: string;
  phone: string;
  classGroupId?: string;
};

export type DashboardSummary = {
  totalStudents: number;
  byNganh: Record<string, number>;
  byPhanDoan: Record<string, number>;
};

export type CurrentUser = {
  id: string;
  userName: string;
  displayName: string;
  mustChangePassword: boolean;
  roles: string[];
};

export type ManagedUser = {
  id: string;
  userName: string;
  displayName: string;
  phoneNumber?: string;
  status: number;
  roles: string[];
  createdAt: string;
  lastLoginAt?: string;
};

export type AcademicYear = { id: string; name: string; startsOn: string; endsOn: string; isCurrent: boolean; classCount: number };
export type ClassItem = { id: string; academicYearId: string; academicYearName: string; name: string; nganh: string; phanDoan: string; isActive: boolean; studentCount: number; teachers: { userId: string; displayName: string; isLeadTeacher: boolean }[] };
export type AssignableTeacher = { id: string; userName: string; displayName: string };
export type AttendanceClass = { id: string; name: string; nganh: string; phanDoan: string; studentCount: number };
export type AttendanceStudent = { id: string; name: string; christian: string; className: string; status: number; hasRecord: boolean; source?: number; occurredAt?: string };
export type AttendanceHistoryItem = { id: string; attendanceId: string; studentId: string; studentName: string; classGroupId: string; className: string; previousStatus?: number; newStatus: number; source: number; isDuplicate: boolean; changedAt: string; actorName: string };
export type GradeScore = { assessmentType: number; value: number };
export type GradeStudent = { id: string; name: string; christian: string; scores: GradeScore[] };
export type GradeBook = { classGroupId: string; semester: number; subject: string; isLocked: boolean; students: GradeStudent[] };
export type StudentQrStatus = { id: string; fullName: string; hasActiveQr: boolean; qrValue?: string; credential?: { id: string; issuedAt: string; lastUsedAt?: string } };
export type IssuedStudentQr = { id: string; studentId: string; fullName: string; issuedAt: string; qrValue: string };

const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  "/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    const raw = await response.text();
    let message = raw;
    try {
      const payload = JSON.parse(raw) as { message?: string };
      message = payload.message || raw;
    } catch { /* Response is not JSON. */ }
    throw new Error(message || `Yêu cầu thất bại (${response.status})`);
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
    christian: student.christianName,
    gender: student.gender,
    dateOfBirth: student.dateOfBirth ?? "",
    notes: student.notes,
    cls: student.currentClass?.name ?? "Chưa xếp lớp",
    phone: student.phone,
    classGroupId: student.currentClass?.id,
  };
}

export function toApiStudentPayload(student: StudentForm) {
  return {
    fullName: student.name,
    christianName: student.christian,
    gender: student.gender,
    dateOfBirth: student.dateOfBirth || null,
    notes: student.notes,
    phone: student.phone,
    classGroupId: student.classGroupId,
  };
}

export async function getStudents() {
  const students = await request<ApiStudent[]>("/students");
  return students.map(mapApiStudent).sort((a, b) => compareVietnamesePersonNames(a.name, b.name));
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
  return result.map(mapApiStudent).sort((a, b) => compareVietnamesePersonNames(a.name, b.name));
}

export async function scanQrCode(qrCode: string, classGroupId: string, kind = 1) {
  return request<{
    message: string;
    studentId: string;
    studentName: string;
    className: string;
    nganh: string;
    phanDoan: string;
    status: number;
    source: number;
    occurredAt: string;
    scannedAt: string;
    alreadyRecorded: boolean;
  }>("/attendance/scan", {
    method: "POST",
    body: JSON.stringify({ qrCode, classGroupId, kind }),
  });
}

export function getStudentQrStatus(studentId: string) { return request<StudentQrStatus>(`/qr-credentials/students/${studentId}`); }
export function issueStudentQr(studentId: string) { return request<IssuedStudentQr>(`/qr-credentials/students/${studentId}/issue`, { method: "POST" }); }
export async function revokeStudentQr(studentId: string) { await request<void>(`/qr-credentials/students/${studentId}/revoke`, { method: "POST" }); }

export function getAttendanceClasses() {
  return request<AttendanceClass[]>("/attendance/classes").then(items => items.sort((a, b) => compareVietnameseText(a.name, b.name)));
}

export async function getClassAttendance(classGroupId: string, date: string, kind = 1) {
  const result = await request<{ classGroupId: string; attendanceDate: string; kind: number; students: AttendanceStudent[] }>(`/attendance/classes/${classGroupId}?date=${encodeURIComponent(date)}&kind=${kind}`);
  result.students.sort((a, b) => compareVietnamesePersonNames(a.name, b.name));
  return result;
}

export function getAttendanceHistory(classGroupId: string, date: string, studentId?: string, kind?: number) {
  const student = studentId ? `&studentId=${encodeURIComponent(studentId)}` : "";
  const attendanceKind = kind === undefined ? "" : `&kind=${kind}`;
  return request<AttendanceHistoryItem[]>(`/attendance/history?classGroupId=${classGroupId}&date=${encodeURIComponent(date)}${student}${attendanceKind}`).then(items => items.sort((a, b) => byNewestDate(a.changedAt, b.changedAt)));
}

export type AttendanceReport = { classGroup: { id: string; name: string }; from: string; to: string; students: { id: string; name: string; christian: string }[]; attendances: { studentId: string; attendanceDate: string; kind: number; status: number }[] };
export function getAttendanceReport(classGroupId: string, from: string, to: string) {
  return request<AttendanceReport>(`/attendance/report?classGroupId=${classGroupId}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
}

export function saveManualAttendance(input: { studentId: string; classGroupId: string; attendanceDate: string; kind: number; status: number }) {
  return request<{ id: string; status: number; attendanceDate: string; kind: number; source: number; occurredAt: string }>("/attendance/manual", { method: "PUT", body: JSON.stringify(input) });
}

export async function getGradeBook(classGroupId: string, semester: number, subject = "Giáo lý") {
  const result = await request<GradeBook>(`/scores/classes/${classGroupId}?semester=${semester}&subject=${encodeURIComponent(subject)}`);
  result.students.sort((a, b) => compareVietnamesePersonNames(a.name, b.name));
  return result;
}

export function saveScore(input: { studentId: string; classGroupId: string; subject: string; semester: number; assessmentType: number; value: number | null }) {
  return request<{ studentId: string; assessmentType: number; value: number | null }>("/scores", { method: "PUT", body: JSON.stringify(input) });
}

export function login(userName: string, password: string) {
  return request<CurrentUser>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ userName, password }),
  });
}

export function getCurrentUser() {
  return request<CurrentUser>("/auth/me");
}

export async function logout() {
  await request<void>("/auth/logout", { method: "POST" });
}

export function changePassword(currentPassword: string, newPassword: string) {
  return request<CurrentUser>("/auth/change-password", {
    method: "POST",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export function getManagedUsers() {
  return request<ManagedUser[]>("/admin/users").then(items => items.sort((a, b) => compareVietnamesePersonNames(a.displayName, b.displayName)));
}

export function createManagedUser(input: { userName: string; displayName: string; phoneNumber: string; role: string; password: string }) {
  return request<{ user: ManagedUser }>("/admin/users", { method: "POST", body: JSON.stringify(input) });
}

export function updateManagedUser(id: string, input: { displayName: string; phoneNumber: string; role: string; status: number }) {
  return request<ManagedUser>(`/admin/users/${id}`, { method: "PUT", body: JSON.stringify(input) });
}

export function setManagedUserPassword(id: string, password: string) {
  return request<void>(`/admin/users/${id}/password`, { method: "POST", body: JSON.stringify({ password }) });
}

export function getAcademicYears() { return request<AcademicYear[]>("/academic-years").then(items => items.sort((a, b) => byNewestDate(a.startsOn, b.startsOn))); }
export function createAcademicYear(input: { name: string; startsOn: string; endsOn: string; isCurrent: boolean }) { return request<AcademicYear>("/academic-years", { method: "POST", body: JSON.stringify(input) }); }
export async function updateAcademicYear(id: string, input: { name: string; startsOn: string; endsOn: string; isCurrent: boolean }) { await request<void>(`/academic-years/${id}`, { method: "PUT", body: JSON.stringify(input) }); }
export function getClasses(academicYearId?: string) { return request<ClassItem[]>(`/classes${academicYearId ? `?academicYearId=${academicYearId}` : ""}`).then(items => items.sort((a, b) => compareVietnameseText(a.name, b.name)).map(item => ({ ...item, teachers: [...item.teachers].sort((a, b) => compareVietnamesePersonNames(a.displayName, b.displayName)) }))); }
export function getAssignableTeachers() { return request<AssignableTeacher[]>("/classes/teachers").then(items => items.sort((a, b) => compareVietnamesePersonNames(a.displayName, b.displayName))); }
export async function createClass(input: { academicYearId: string; name: string; nganh: string; phanDoan: string; isActive: boolean }) { await request<{ id: string }>("/classes", { method: "POST", body: JSON.stringify(input) }); }
export async function updateClass(id: string, input: { academicYearId: string; name: string; nganh: string; phanDoan: string; isActive: boolean }) { await request<void>(`/classes/${id}`, { method: "PUT", body: JSON.stringify(input) }); }
export async function assignClassTeachers(id: string, userIds: string[], leadTeacherId?: string) { await request<void>(`/classes/${id}/teachers`, { method: "PUT", body: JSON.stringify({ userIds, leadTeacherId: leadTeacherId || null }) }); }
export async function deleteClass(id: string) { await request<void>(`/classes/${id}`, { method: "DELETE" }); }
import { byNewestDate, compareVietnamesePersonNames, compareVietnameseText } from "../utils/vietnameseSort";
