import { useEffect, useMemo, useState } from "react";
import {
  BookOpenCheck,
  ChevronDown,
  ClipboardList,
  Clock3,
  Download,
  GraduationCap,
  Home,
  LogOut,
  QrCode,
  Search,
  UsersRound,
} from "lucide-react";
import {
  getAttendanceClasses,
  getAttendanceHistory,
  getAttendanceReport,
  getClassAttendance,
  getGradeBook,
  saveManualAttendance,
  saveScore,
  type AttendanceClass,
  type AttendanceHistoryItem,
  type AttendanceStudent,
  type GradeStudent,
} from "./api/tnttApi";
import TeacherQrScanner from "./TeacherQrScanner";
import StudentQrDialog from "./StudentQrDialog";
import { compareVietnamesePersonNames } from "./utils/vietnameseSort";
import * as XLSX from "xlsx";
import "./teacher-dashboard.css";

const NAV = [
  { id: "overview", label: "Tổng quan", icon: Home },
  { id: "students", label: "Thiếu nhi", icon: UsersRound },
  { id: "attendance", label: "Điểm danh", icon: ClipboardList },
  { id: "grades", label: "Nhập điểm", icon: GraduationCap },
] as const;
type Tab = (typeof NAV)[number]["id"];
const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};
const isoWeekValue = (date = new Date()) => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
};
const weekMonday = (value: string) => {
  const [year, week] = value.split("-W").map(Number);
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - (jan4.getUTCDay() || 7) + 1 + (week - 1) * 7);
  return monday;
};
const ymd = (date: Date) => date.toISOString().slice(0, 10);
const ASSESSMENTS = [
  { id: 0, label: "Miệng" },
  { id: 1, label: "15 phút" },
  { id: 2, label: "Một tiết" },
  { id: 3, label: "Thi" },
];
const ATTENDANCE_OPTIONS = [
  { value: 0, label: "Có mặt" },
  { value: 3, label: "Trễ" },
  { value: 1, label: "Vắng" },
];

function attendanceEvidence(student: AttendanceStudent) {
  if (!student.hasRecord) return "Chưa quét QR · mặc định vắng";
  const time = student.occurredAt ? new Date(student.occurredAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "không rõ giờ";
  return student.source === 0 ? `Đã quét QR lúc ${time}` : `GLV điều chỉnh lúc ${time}`;
}

export default function TeacherDashboard({
  onLogout,
}: {
  onLogout?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [classes, setClasses] = useState<AttendanceClass[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [students, setStudents] = useState<AttendanceStudent[]>([]);
  const [attendanceHistory, setAttendanceHistory] = useState<AttendanceHistoryItem[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [message, setMessage] = useState("");
  const [attendanceMode, setAttendanceMode] = useState<"scan" | "list">("scan");
  const [attendanceKind, setAttendanceKind] = useState<0 | 1>(1);
  const [qrStudent, setQrStudent] = useState<AttendanceStudent | null>(null);
  const [semester, setSemester] = useState(1);
  const [gradeStudents, setGradeStudents] = useState<GradeStudent[]>([]);
  const [gradeLocked, setGradeLocked] = useState(false);
  const [fromWeek, setFromWeek] = useState(isoWeekValue());
  const [toWeek, setToWeek] = useState(isoWeekValue());
  const [exporting, setExporting] = useState(false);
  const attendanceDate = today();

  useEffect(() => {
    let mounted = true;
    getAttendanceClasses()
      .then((items) => {
        if (!mounted) return;
        setClasses(items);
        setSelectedClass(items[0]?.id ?? "");
      })
      .catch(
        () => mounted && setMessage("Không thể tải các lớp được phân công."),
      )
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);
  useEffect(() => {
    if (!selectedClass) {
      setStudents([]);
      return;
    }
    let mounted = true;
    setLoading(true);
    Promise.all([getClassAttendance(selectedClass, attendanceDate, attendanceKind), getAttendanceHistory(selectedClass, attendanceDate, undefined, attendanceKind)])
      .then(([result, history]) => {
        if (mounted) {
          setStudents(result.students);
          setAttendanceHistory(history);
          setMessage("");
        }
      })
      .catch(
        () =>
          mounted && setMessage("Không thể tải danh sách điểm danh của lớp."),
      )
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [selectedClass, attendanceDate, attendanceKind]);
  useEffect(() => {
    if (activeTab !== "grades" || !selectedClass) return;
    let mounted = true;
    setLoading(true);
    getGradeBook(selectedClass, semester)
      .then((result) => {
        if (mounted) {
          setGradeStudents(result.students);
          setGradeLocked(result.isLocked);
          setMessage("");
        }
      })
      .catch(
        (e) =>
          mounted &&
          setMessage(e instanceof Error ? e.message : "Không thể tải sổ điểm."),
      )
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [activeTab, selectedClass, semester]);

  const selected = classes.find((item) => item.id === selectedClass);
  const visibleStudents = useMemo(
    () =>
      students
        .filter((item) =>
          `${item.name} ${item.christian}`
            .toLowerCase()
            .includes(query.toLowerCase()),
        )
        .sort((a, b) => compareVietnamesePersonNames(a.name, b.name)),
    [students, query],
  );
  const presentCount = students.filter((item) => item.status === 0).length;
  const lateCount = students.filter((item) => item.status === 3).length;
  const absentCount = students.length - presentCount - lateCount;

  async function setAttendanceStatus(student: AttendanceStudent, status: number) {
    if (!selectedClass || savingId) return;
    setSavingId(student.id);
    setMessage("");
    try {
      const result = await saveManualAttendance({
        studentId: student.id,
        classGroupId: selectedClass,
        attendanceDate,
        kind: attendanceKind,
        status,
      });
      setStudents((items) =>
        items.map((item) =>
          item.id === student.id ? { ...item, status, hasRecord: true, source: result.source, occurredAt: result.occurredAt } : item,
        ),
      );
      setAttendanceHistory(await getAttendanceHistory(selectedClass, attendanceDate, undefined, attendanceKind));
    } catch {
      setMessage(`Không thể lưu điểm danh cho ${student.name}.`);
    } finally {
      setSavingId("");
    }
  }
  async function updateGrade(
    studentId: string,
    assessmentType: number,
    raw: string,
  ) {
    if (!selectedClass || gradeLocked) return;
    const value = raw === "" ? null : Number(raw);
    if (value !== null && (Number.isNaN(value) || value < 0 || value > 10)) {
      setMessage("Điểm phải nằm trong khoảng từ 0 đến 10.");
      return;
    }
    setSavingId(`${studentId}-${assessmentType}`);
    setMessage("");
    try {
      await saveScore({
        studentId,
        classGroupId: selectedClass,
        subject: "Giáo lý",
        semester,
        assessmentType,
        value,
      });
      setGradeStudents((rows) =>
        rows.map((row) =>
          row.id !== studentId
            ? row
            : {
                ...row,
                scores:
                  value === null
                    ? row.scores.filter(
                        (x) => x.assessmentType !== assessmentType,
                      )
                    : [
                        ...row.scores.filter(
                          (x) => x.assessmentType !== assessmentType,
                        ),
                        { assessmentType, value },
                      ],
              },
        ),
      );
      setMessage("Đã lưu điểm.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Không thể lưu điểm.");
    } finally {
      setSavingId("");
    }
  }

  async function exportAttendance() {
    if (!selectedClass) return;
    setExporting(true);
    setMessage("");
    try {
      const from = weekMonday(fromWeek);
      const toStart = weekMonday(toWeek);
      if (toStart < from) throw new Error("Tuần kết thúc phải từ tuần bắt đầu trở đi.");
      const to = new Date(toStart);
      to.setUTCDate(to.getUTCDate() + 6);
      const report = await getAttendanceReport(selectedClass, ymd(from), ymd(to));
      const weeks: Date[] = [];
      for (let cursor = new Date(from); cursor <= to; cursor.setUTCDate(cursor.getUTCDate() + 7)) {
        weeks.push(new Date(cursor));
      }
      const attendance = new Set(report.attendances.map((x) => `${x.studentId}|${x.attendanceDate}|${x.kind}`));
      const ordered = [...report.students].sort((a, b) => compareVietnamesePersonNames(a.name, b.name));
      const rows = ordered.flatMap((student, index) => weeks.map((start) => {
        const end = new Date(start);
        end.setUTCDate(end.getUTCDate() + 6);
        let mass = false;
        let lesson = false;
        for (let cursor = new Date(start); cursor <= end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
          const date = ymd(cursor);
          mass ||= attendance.has(`${student.id}|${date}|0`);
          lesson ||= attendance.has(`${student.id}|${date}|1`);
        }
        return {
          STT: index + 1,
          "Tên Thánh": student.christian || "",
          "Họ và tên": student.name,
          Lớp: report.classGroup.name,
          Tuần: `${ymd(start)} - ${ymd(end)}`,
          TL: mass ? "x" : "",
          GL: lesson ? "x" : "",
        };
      }));
      const sheet = XLSX.utils.json_to_sheet(rows);
      sheet["!cols"] = [{ wch: 6 }, { wch: 16 }, { wch: 30 }, { wch: 18 }, { wch: 25 }, { wch: 8 }, { wch: 8 }];
      const book = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(book, sheet, "Chuyên cần");
      XLSX.writeFile(book, `chuyen-can-${report.classGroup.name}-${fromWeek}-${toWeek}.xlsx`);
      setMessage(`Đã xuất chuyên cần của ${ordered.length} thiếu nhi trong ${weeks.length} tuần.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Không thể xuất báo cáo chuyên cần.");
    } finally {
      setExporting(false);
    }
  }

  function exportGrades() {
    if (!selected || !gradeStudents.length) return;
    const ordered = [...gradeStudents].sort((a, b) => compareVietnamesePersonNames(a.name, b.name));
    const rows = ordered.map((student, index) => {
      const score = (type: number) => student.scores.find((item) => item.assessmentType === type)?.value ?? "";
      const values = student.scores.map((item) => Number(item.value));
      return {
        STT: index + 1,
        "Tên Thánh": student.christian || "",
        "Họ và tên": student.name,
        Lớp: selected.name,
        "Học kỳ": semester,
        Miệng: score(0),
        "15 phút": score(1),
        "Một tiết": score(2),
        Thi: score(3),
        "Trung bình": values.length ? Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2)) : "",
      };
    });
    const sheet = XLSX.utils.json_to_sheet(rows);
    sheet["!cols"] = [{ wch: 6 }, { wch: 16 }, { wch: 30 }, { wch: 18 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 12 }];
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, `Học kỳ ${semester}`);
    XLSX.writeFile(book, `bang-diem-${selected.name}-hoc-ky-${semester}.xlsx`);
    setMessage(`Đã xuất bảng điểm học kỳ ${semester} của ${ordered.length} thiếu nhi.`);
  }

  return (
    <div className="teacher-app">
      <aside className="teacher-sidebar">
        <div className="teacher-brand">
          <span>+</span>
          <div>
            <strong>TMT Connect</strong>
            <small>Không gian GLV</small>
          </div>
        </div>
        <nav>
          {NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={activeTab === id ? "active" : ""}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        {onLogout && (
          <button className="teacher-logout" onClick={onLogout}>
            <LogOut size={18} />
            Đăng xuất
          </button>
        )}
      </aside>
      <main className="teacher-main">
        <header className="teacher-header">
          <div>
            <h1>
              {activeTab === "overview"
                ? "Lớp của tôi"
                : activeTab === "students"
                  ? "Thiếu nhi lớp mình"
                  : activeTab === "attendance"
                    ? "Điểm danh buổi học"
                    : "Nhập điểm"}
            </h1>
            <p>{selected?.name || "Chưa được phân công lớp"}</p>
          </div>
          <label className="teacher-class-select">
            <BookOpenCheck size={18} />
            <select
              aria-label="Chọn lớp"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
            >
              {classes.length ? (
                classes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))
              ) : (
                <option value="">Chưa có lớp</option>
              )}
            </select>
            <ChevronDown size={16} />
          </label>
          {onLogout && <button className="teacher-mobile-logout" onClick={onLogout} aria-label="Đăng xuất"><LogOut size={18}/><span>Đăng xuất</span></button>}
        </header>
        {message && (
          <div className="teacher-api-message" role="status">
            {message}
          </div>
        )}
        {(activeTab === "overview" || activeTab === "attendance") && <div className="attendance-kind-switch" role="group" aria-label="Loại điểm danh">
          <button className={attendanceKind === 0 ? "active" : ""} onClick={() => setAttendanceKind(0)}>Thánh Lễ</button>
          <button className={attendanceKind === 1 ? "active" : ""} onClick={() => setAttendanceKind(1)}>Giáo Lý</button>
        </div>}
        {loading ? (
          <div className="teacher-empty">Đang tải dữ liệu lớp…</div>
        ) : activeTab === "overview" ? (
          <>
            <section className="teacher-status-band">
              <div>
                <span>Học viên trong lớp</span>
                <strong>{students.length}</strong>
              </div>
              <div>
                <span>Có mặt hôm nay</span>
                <strong>{presentCount}</strong>
              </div>
              <div>
                <span>Đi trễ</span>
                <strong>{lateCount}</strong>
              </div>
              <div>
                <span>Vắng</span>
                <strong>{absentCount}</strong>
              </div>
            </section>
            <section className="teacher-work-grid">
              <button
                className="teacher-primary-task"
                onClick={() => {
                  setAttendanceMode("scan");
                  setActiveTab("attendance");
                }}
              >
                <QrCode size={25} />
                <span>
                  <strong>Bắt đầu điểm danh</strong>
                  <small>Quét QR hoặc đánh dấu trực tiếp theo danh sách</small>
                </span>
              </button>
              <div className="teacher-roster">
                <div>
                  <h2>Theo dõi điểm danh hôm nay</h2>
                  <span>Có mặt {presentCount} · Trễ {lateCount} · Vắng {absentCount}</span>
                </div>
                {visibleStudents.map((student, index) => (
                  <div className={`teacher-student-row attendance-${student.status}`} key={student.id}>
                    <b>{index + 1}</b>
                    <span>
                      <strong>{student.name}</strong>
                      <small>{attendanceEvidence(student)}</small>
                    </span>
                    <select aria-label={`Trạng thái của ${student.name}`} value={student.status} disabled={savingId === student.id} onChange={(event) => void setAttendanceStatus(student, Number(event.target.value))}>
                      {ATTENDANCE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                  </div>
                ))}
                {!students.length && (
                  <p>Chưa có thiếu nhi trong lớp được chọn.</p>
                )}
              </div>
            </section>
            <section className="teacher-history">
              <div><h2><Clock3 size={18}/>Lịch sử thay đổi hôm nay</h2><span>{attendanceHistory.length} sự kiện</span></div>
              {attendanceHistory.slice(0, 100).map((item) => <article key={item.id}>
                <time>{new Date(item.changedAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</time>
                <span><strong>{item.studentName}</strong><small>{item.isDuplicate ? "Quét lại · đã điểm danh trước đó" : item.source === 0 ? "Đã quét QR" : `GLV điều chỉnh: ${ATTENDANCE_OPTIONS.find(x => x.value === item.newStatus)?.label ?? "Khác"}`} · {item.actorName}</small></span>
              </article>)}
              {!attendanceHistory.length && <p>Chưa có lượt quét hoặc điều chỉnh nào hôm nay.</p>}
            </section>
          </>
        ) : activeTab === "students" ? (
          <section className="teacher-students">
            <div className="teacher-students-head">
              <div>
                <h2>Danh sách thiếu nhi</h2>
                <p>{students.length} em · quản lý QR thẻ tên của lớp</p>
              </div>
              <label>
                <Search size={17} />
                <input
                  aria-label="Tìm thiếu nhi"
                  placeholder="Tìm họ tên hoặc tên thánh"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
            </div>
            <div className="teacher-student-list">
              {visibleStudents.map((student, index) => (
                <article key={student.id}>
                  <b>{index + 1}</b>
                  <span>
                    <strong>{student.name}</strong>
                    <small>{student.christian || "Chưa có tên thánh"}</small>
                  </span>
                  <button onClick={() => setQrStudent(student)}>
                    <QrCode size={18} />
                    <span>QR thẻ tên</span>
                  </button>
                </article>
              ))}
              {!visibleStudents.length && (
                <div className="teacher-empty">
                  <UsersRound size={28} />
                  Không tìm thấy thiếu nhi.
                </div>
              )}
            </div>
          </section>
        ) : activeTab === "attendance" ? (
          <section className="attendance-workspace">
            <div className="teacher-export-bar">
              <label>
                Từ tuần
                <input type="week" value={fromWeek} onChange={(event) => setFromWeek(event.target.value)} />
              </label>
              <label>
                Đến tuần
                <input type="week" value={toWeek} onChange={(event) => setToWeek(event.target.value)} />
              </label>
              <button disabled={exporting || !selectedClass} onClick={() => void exportAttendance()}>
                <Download size={17} />
                {exporting ? "Đang xuất…" : "Xuất chuyên cần"}
              </button>
            </div>
            <div className="attendance-mode">
              <button
                className={attendanceMode === "scan" ? "active" : ""}
                onClick={() => setAttendanceMode("scan")}
              >
                <QrCode size={17} />
                Quét QR
              </button>
              <button
                className={attendanceMode === "list" ? "active" : ""}
                onClick={() => setAttendanceMode("list")}
              >
                <ClipboardList size={17} />
                Danh sách
              </button>
            </div>
            {attendanceMode === "scan" ? (
              <TeacherQrScanner
                classGroupId={selectedClass}
                kind={attendanceKind}
                onRecorded={({ studentId, occurredAt, status }) => {
                  setStudents((items) =>
                    items.map((item) =>
                      item.id === studentId ? { ...item, status, hasRecord: true, source: item.source ?? 0, occurredAt } : item,
                    ),
                  );
                  void getAttendanceHistory(selectedClass, attendanceDate, undefined, attendanceKind).then(setAttendanceHistory);
                }}
              />
            ) : (
              <>
                <div className="attendance-toolbar">
                  <div>
                    <h2>Danh sách điểm danh</h2>
                    <p>
                      Dữ liệu được lưu trực tiếp vào hệ thống ·{" "}
                      {new Date(
                        `${attendanceDate}T00:00:00`,
                      ).toLocaleDateString("vi-VN")}
                    </p>
                  </div>
                  <label>
                    <Search size={17} />
                    <input
                      aria-label="Tìm thiếu nhi"
                      placeholder="Tìm theo họ tên"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </label>
                </div>
                <div className="attendance-progress">
                  <span>Có mặt {presentCount} · Trễ {lateCount} · Vắng {absentCount}</span>
                  <strong>
                    {presentCount + lateCount}/{students.length} đã đến
                  </strong>
                </div>
                <div className="attendance-list">
                  {visibleStudents.map((student, index) => (
                    <div key={student.id} className={`attendance-${student.status}`}>
                      <b>{index + 1}</b>
                      <span>
                        <strong>{student.name}</strong>
                        <small>{attendanceEvidence(student)}</small>
                      </span>
                      <select aria-label={`Trạng thái của ${student.name}`} value={student.status} disabled={savingId === student.id} onChange={(event) => void setAttendanceStatus(student, Number(event.target.value))}>
                        {ATTENDANCE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    </div>
                  ))}
                  {!visibleStudents.length && (
                    <div className="teacher-empty">
                      <UsersRound size={28} />
                      Không tìm thấy thiếu nhi.
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        ) : (
          <section className="grade-workspace">
            <div className="grade-toolbar">
              <div>
                <h2>Sổ điểm Giáo lý</h2>
                <p>
                  {gradeLocked
                    ? "Học kỳ đã khóa — chỉ được xem"
                    : "Nhập điểm từ 0 đến 10; để trống để xóa điểm"}
                </p>
              </div>
              <div className="grade-actions">
                <select
                  aria-label="Chọn học kỳ"
                  value={semester}
                  onChange={(e) => setSemester(Number(e.target.value))}
                >
                  <option value={1}>Học kỳ 1</option>
                  <option value={2}>Học kỳ 2</option>
                </select>
                <button disabled={!gradeStudents.length} onClick={exportGrades}>
                  <Download size={17} />
                  Xuất bảng điểm
                </button>
              </div>
            </div>
            <div className="grade-table">
              <table>
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Thiếu nhi</th>
                    {ASSESSMENTS.map((x) => (
                      <th key={x.id}>{x.label}</th>
                    ))}
                    <th>Trung bình</th>
                  </tr>
                </thead>
                <tbody>
                  {gradeStudents.map((student, index) => {
                    const average = student.scores.length
                      ? (
                          student.scores.reduce((sum, x) => sum + x.value, 0) /
                          student.scores.length
                        ).toFixed(1)
                      : "—";
                    return (
                      <tr key={student.id}>
                        <td>{index + 1}</td>
                        <td>
                          <strong>{student.name}</strong>
                          <small>
                            {student.christian || "Chưa có tên thánh"}
                          </small>
                        </td>
                        {ASSESSMENTS.map((item) => {
                          const score = student.scores.find(
                            (x) => x.assessmentType === item.id,
                          );
                          return (
                            <td key={item.id}>
                              <input
                                aria-label={`${item.label} của ${student.name}`}
                                type="number"
                                min="0"
                                max="10"
                                step="0.25"
                                disabled={
                                  gradeLocked ||
                                  savingId === `${student.id}-${item.id}`
                                }
                                defaultValue={score?.value ?? ""}
                                onBlur={(e) =>
                                  updateGrade(
                                    student.id,
                                    item.id,
                                    e.target.value,
                                  )
                                }
                              />
                            </td>
                          );
                        })}
                        <td>
                          <b>{average}</b>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!gradeStudents.length && (
                <div className="teacher-empty">Lớp chưa có thiếu nhi.</div>
              )}
            </div>
          </section>
        )}
      </main>
      {qrStudent && (
        <StudentQrDialog
          student={{
            id: qrStudent.id,
            name: qrStudent.name,
            christian: qrStudent.christian,
            cls: qrStudent.className || selected?.name || "",
          }}
          onClose={() => setQrStudent(null)}
        />
      )}
      <nav className="teacher-mobile-nav">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={activeTab === id ? "active" : ""}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
