import { useEffect, useMemo, useState } from "react";
import {
  CalendarCheck,
  Check,
  Clock3,
  Download,
  FileSpreadsheet,
  GraduationCap,
  Search,
} from "lucide-react";
import {
  getAttendanceClasses,
  getAttendanceHistory,
  getClassAttendance,
  getGradeBook,
  saveManualAttendance,
  saveScore,
  type AttendanceClass,
  type AttendanceHistoryItem,
  type AttendanceStudent,
  type ClassItem,
  type GradeStudent,
} from "./api/tnttApi";
import { getAttendanceReport } from "./api/tnttApi";
import { compareVietnamesePersonNames } from "./utils/vietnameseSort";
import * as XLSX from "xlsx";

const today = () => new Date().toISOString().slice(0, 10);
const attendanceStatusLabel = (status?: number) =>
  status === 0
    ? "Có mặt"
    : status === 3
      ? "Trễ"
      : status === 1
        ? "Vắng"
        : status === 2
          ? "Có phép"
          : "Chưa ghi nhận";

export function AttendanceOperations() {
  const [classes, setClasses] = useState<AttendanceClass[]>([]),
    [classId, setClassId] = useState(""),
    [date, setDate] = useState(today()),
    [kind, setKind] = useState(1),
    [rows, setRows] = useState<AttendanceStudent[]>([]),
    [history, setHistory] = useState<AttendanceHistoryItem[]>([]),
    [query, setQuery] = useState(""),
    [message, setMessage] = useState(""),
    [loading, setLoading] = useState(false),
    [savingId, setSavingId] = useState("");
  useEffect(() => {
    getAttendanceClasses()
      .then((items) => {
        setClasses(items);
        setClassId((value) => value || items[0]?.id || "");
      })
      .catch((e) =>
        setMessage(e instanceof Error ? e.message : "Không tải được lớp"),
      );
  }, []);
  useEffect(() => {
    if (!classId) {
      setRows([]);
      setHistory([]);
      return;
    }
    let mounted = true;
    setLoading(true);
    setMessage("");
    Promise.all([
      getClassAttendance(classId, date, kind),
      getAttendanceHistory(classId, date, undefined, kind),
    ])
      .then(([result, events]) => {
        if (mounted) {
          setRows(result.students);
          setHistory(events);
        }
      })
      .catch((e) => {
        if (mounted) {
          setRows([]);
          setHistory([]);
          setMessage(
            e instanceof Error ? e.message : "Không tải được chuyên cần",
          );
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [classId, date, kind]);
  const visible = useMemo(
    () =>
      rows
        .filter((x) =>
          `${x.christian} ${x.name}`
            .toLowerCase()
            .includes(query.toLowerCase()),
        )
        .sort((a, b) => compareVietnamesePersonNames(a.name, b.name)),
    [rows, query],
  );
  async function toggle(row: AttendanceStudent) {
    if (savingId) return;
    const status = row.status === 0 ? 1 : 0;
    setSavingId(row.id);
    setMessage("");
    try {
      const result = await saveManualAttendance({
        studentId: row.id,
        classGroupId: classId,
        attendanceDate: date,
        kind,
        status,
      });
      setRows((old) =>
        old.map((x) =>
          x.id === row.id
            ? {
                ...x,
                status,
                hasRecord: true,
                source: result.source,
                occurredAt: result.occurredAt,
              }
            : x,
        ),
      );
      setHistory(await getAttendanceHistory(classId, date, undefined, kind));
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Không thể lưu chuyên cần");
    } finally {
      setSavingId("");
    }
  }
  return (
    <section className="ops-page">
      <header className="ops-heading">
        <div>
          <h1>Quản lý chuyên cần</h1>
          <p>
            Admin và BĐH có thể theo dõi, điều chỉnh điểm danh theo lớp và ngày.
          </p>
        </div>
      </header>
      {message && <div className="ops-message">{message}</div>}
      <div className="ops-toolbar">
        <label>
          Lớp
          <select value={classId} onChange={(e) => setClassId(e.target.value)}>
            {classes.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name} ({x.studentCount})
              </option>
            ))}
          </select>
        </label>
        <label>
          Ngày
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <label>
          Buổi
          <select value={kind} onChange={(e) => setKind(Number(e.target.value))}>
            <option value={0}>Thánh Lễ</option>
            <option value={1}>Giáo Lý</option>
          </select>
        </label>
        <label className="ops-search">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm thiếu nhi"
          />
        </label>
      </div>
      <div className="ops-table">
        <div className="ops-table-title">
          <span>
            <CalendarCheck size={18} />
            Danh sách chuyên cần
          </span>
          <b>
            {rows.filter((x) => x.status === 0).length}/{rows.length} có mặt
          </b>
        </div>
        {loading ? (
          <div className="ops-loading">Đang tải danh sách chuyên cần…</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>STT</th>
                <th>Tên thánh</th>
                <th>Họ và tên</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row, i) => (
                <tr key={row.id}>
                  <td>{i + 1}</td>
                  <td>{row.christian}</td>
                  <td>
                    <strong>{row.name}</strong>
                  </td>
                  <td>
                    <button
                      disabled={savingId === row.id}
                      className={row.status === 0 ? "is-present" : ""}
                      onClick={() => toggle(row)}
                    >
                      <Check size={15} />
                      {savingId === row.id
                        ? "Đang lưu…"
                        : row.status === 0
                          ? "Có mặt"
                          : "Đánh dấu có mặt"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="ops-table attendance-history">
        <div className="ops-table-title">
          <span>
            <Clock3 size={18} />
            Lịch sử thay đổi
          </span>
          <b>{history.length} sự kiện</b>
        </div>
        <table>
          <thead>
            <tr>
              <th>Thời gian</th>
              <th>Thiếu nhi</th>
              <th>Thay đổi</th>
              <th>Nguồn</th>
              <th>Người thực hiện</th>
            </tr>
          </thead>
          <tbody>
            {history.map((item) => (
              <tr key={item.id}>
                <td>{new Date(item.changedAt).toLocaleString("vi-VN")}</td>
                <td>
                  <strong>{item.studentName}</strong>
                </td>
                <td>
                  {attendanceStatusLabel(item.previousStatus)} →{" "}
                  {attendanceStatusLabel(item.newStatus)}
                </td>
                <td>{item.source === 0 ? "Quét QR" : "Thủ công"}</td>
                <td>{item.actorName}</td>
              </tr>
            ))}
            {!history.length && (
              <tr>
                <td colSpan={5}>Chưa có thay đổi nào trong ngày này.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const assessmentColumns = [
  { id: 0, label: "Miệng" },
  { id: 1, label: "15 phút" },
  { id: 2, label: "Một tiết" },
  { id: 3, label: "Thi" },
];
export function GradeOperations() {
  const [classes, setClasses] = useState<AttendanceClass[]>([]),
    [classId, setClassId] = useState(""),
    [semester, setSemester] = useState(1),
    [rows, setRows] = useState<GradeStudent[]>([]),
    [locked, setLocked] = useState(false),
    [message, setMessage] = useState(""),
    [saving, setSaving] = useState("");
  useEffect(() => {
    getAttendanceClasses()
      .then((items) => {
        setClasses(items);
        setClassId(items[0]?.id || "");
      })
      .catch((e) =>
        setMessage(e instanceof Error ? e.message : "Không tải được lớp"),
      );
  }, []);
  useEffect(() => {
    if (!classId) return;
    getGradeBook(classId, semester)
      .then((result) => {
        setRows(result.students);
        setLocked(result.isLocked);
        setMessage("");
      })
      .catch((e) =>
        setMessage(e instanceof Error ? e.message : "Không tải được sổ điểm"),
      );
  }, [classId, semester]);
  async function update(
    studentId: string,
    assessmentType: number,
    raw: string,
  ) {
    const value = raw === "" ? null : Number(raw);
    if (value !== null && (Number.isNaN(value) || value < 0 || value > 10)) {
      setMessage("Điểm phải nằm trong khoảng từ 0 đến 10.");
      return;
    }
    const key = `${studentId}-${assessmentType}`;
    setSaving(key);
    try {
      await saveScore({
        studentId,
        classGroupId: classId,
        subject: "Giáo lý",
        semester,
        assessmentType,
        value,
      });
      setRows((old) =>
        old.map((row) =>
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
      setMessage(e instanceof Error ? e.message : "Không lưu được điểm");
    } finally {
      setSaving("");
    }
  }
  return (
    <section className="ops-page">
      <header className="ops-heading">
        <div>
          <h1>Quản lý điểm số</h1>
          <p>
            Admin và BĐH xem, nhập và điều chỉnh sổ điểm Giáo lý theo học kỳ.
          </p>
        </div>
      </header>
      {message && <div className="ops-message">{message}</div>}
      <div className="ops-toolbar">
        <label>
          Lớp
          <select value={classId} onChange={(e) => setClassId(e.target.value)}>
            {classes.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name} ({x.studentCount})
              </option>
            ))}
          </select>
        </label>
        <label>
          Học kỳ
          <select
            value={semester}
            onChange={(e) => setSemester(Number(e.target.value))}
          >
            <option value={1}>Học kỳ 1</option>
            <option value={2}>Học kỳ 2</option>
          </select>
        </label>
        {locked && <strong>Sổ điểm đã khóa</strong>}
      </div>
      <div className="ops-table grade-admin-table">
        <div className="ops-table-title">
          <span>
            <GraduationCap size={18} />
            Sổ điểm Giáo lý
          </span>
          <b>{rows.length} thiếu nhi</b>
        </div>
        <table>
          <thead>
            <tr>
              <th>STT</th>
              <th>Tên thánh</th>
              <th>Họ và tên</th>
              {assessmentColumns.map((x) => (
                <th key={x.id}>{x.label}</th>
              ))}
              <th>TB</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const average = row.scores.length
                ? (
                    row.scores.reduce((sum, x) => sum + x.value, 0) /
                    row.scores.length
                  ).toFixed(1)
                : "—";
              return (
                <tr key={row.id}>
                  <td>{i + 1}</td>
                  <td>{row.christian}</td>
                  <td>
                    <strong>{row.name}</strong>
                  </td>
                  {assessmentColumns.map((item) => (
                    <td key={item.id}>
                      <input
                        aria-label={`${item.label} của ${row.name}`}
                        type="number"
                        min="0"
                        max="10"
                        step="0.25"
                        disabled={locked || saving === `${row.id}-${item.id}`}
                        defaultValue={
                          row.scores.find((x) => x.assessmentType === item.id)
                            ?.value ?? ""
                        }
                        onBlur={(e) => update(row.id, item.id, e.target.value)}
                      />
                    </td>
                  ))}
                  <td>
                    <strong>{average}</strong>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

type ReportStudent = {
  id: string;
  name: string;
  christian: string;
  cls: string;
  phone: string;
};
const isoWeekValue = (date = new Date()) => {
  const d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
  );
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(
    ((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7,
  );
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
};
const weekMonday = (value: string) => {
  const [yearPart, weekPart] = value.split("-W").map(Number);
  const jan4 = new Date(Date.UTC(yearPart, 0, 4));
  const monday = new Date(jan4);
  monday.setUTCDate(
    jan4.getUTCDate() - (jan4.getUTCDay() || 7) + 1 + (weekPart - 1) * 7,
  );
  return monday;
};
const ymd = (date: Date) => date.toISOString().slice(0, 10);
export function ReportsOperations({
  students,
  classes,
}: {
  students: ReportStudent[];
  classes: ClassItem[];
}) {
  const [classId, setClassId] = useState(classes[0]?.id ?? ""),
    [fromWeek, setFromWeek] = useState(isoWeekValue()),
    [toWeek, setToWeek] = useState(isoWeekValue()),
    [exporting, setExporting] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => {
    if (!classId && classes[0]) setClassId(classes[0].id);
  }, [classes, classId]);
  function downloadCsv() {
    const escape = (v: unknown) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const ordered = [...students].sort((a, b) =>
      compareVietnamesePersonNames(a.name, b.name),
    );
    const lines = [
      ["STT", "Tên thánh", "Họ và tên", "Lớp", "SĐT phụ huynh"]
        .map(escape)
        .join(","),
      ...ordered.map((x, i) =>
        [i + 1, x.christian, x.name, x.cls, x.phone].map(escape).join(","),
      ),
    ];
    const blob = new Blob(["\ufeff" + lines.join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `danh-sach-thieu-nhi-${today()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
  async function downloadAttendance() {
    if (!classId) return;
    setExporting(true);
    setMessage("");
    try {
      const from = weekMonday(fromWeek),
        toStart = weekMonday(toWeek);
      if (toStart < from)
        throw new Error("Tuần kết thúc phải từ tuần bắt đầu trở đi.");
      const to = new Date(toStart);
      to.setUTCDate(to.getUTCDate() + 6);
      const report = await getAttendanceReport(classId, ymd(from), ymd(to));
      const weeks: Date[] = [];
      for (
        let cursor = new Date(from);
        cursor <= to;
        cursor.setUTCDate(cursor.getUTCDate() + 7)
      )
        weeks.push(new Date(cursor));
      const attendance = new Set(
        report.attendances.map(
          (x) => `${x.studentId}|${x.attendanceDate}|${x.kind}`,
        ),
      );
      const ordered = [...report.students].sort((a, b) =>
        compareVietnamesePersonNames(a.name, b.name),
      );
      const rows = ordered.flatMap((student, index) =>
        weeks.map((start, weekIndex) => {
          const end = new Date(start);
          end.setUTCDate(end.getUTCDate() + 6);
          let tl = false,
            gl = false;
          for (
            let cursor = new Date(start);
            cursor <= end;
            cursor.setUTCDate(cursor.getUTCDate() + 1)
          ) {
            const date = ymd(cursor);
            tl ||= attendance.has(`${student.id}|${date}|0`);
            gl ||= attendance.has(`${student.id}|${date}|1`);
          }
          return {
            STT: index + 1,
            "Tên Thánh": student.christian || "",
            "Họ và tên": student.name,
            Lớp: report.classGroup.name,
            Tuần: `${ymd(start)} - ${ymd(end)}`,
            TL: tl ? "x" : "",
            GL: gl ? "x" : "",
          };
        }),
      );
      const sheet = XLSX.utils.json_to_sheet(rows);
      sheet["!cols"] = [
        { wch: 6 },
        { wch: 16 },
        { wch: 30 },
        { wch: 18 },
        { wch: 25 },
        { wch: 8 },
        { wch: 8 },
      ];
      const book = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(book, sheet, "Chuyên cần");
      XLSX.writeFile(
        book,
        `chuyen-can-${report.classGroup.name}-${fromWeek}-${toWeek}.xlsx`,
      );
      setMessage(
        `Đã xuất ${ordered.length} thiếu nhi trong ${weeks.length} tuần.`,
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Không thể xuất báo cáo chuyên cần.",
      );
    } finally {
      setExporting(false);
    }
  }
  return (
    <section className="ops-page">
      <header className="ops-heading">
        <div>
          <h1>Báo cáo & xuất dữ liệu</h1>
          <p>Tổng hợp dữ liệu vận hành để lưu trữ và gửi phụ huynh.</p>
        </div>
      </header>
      {message && <div className="ops-message">{message}</div>}
      <div className="report-grid">
        <article>
          <FileSpreadsheet size={24} />
          <span>
            <strong>Danh sách thiếu nhi</strong>
            <small>
              {students.length} hồ sơ thuộc {classes.length} lớp
            </small>
          </span>
          <button onClick={downloadCsv}>
            <Download size={16} />
            Tải CSV
          </button>
        </article>
        <article className="attendance-export">
          <CalendarCheck size={24} />
          <span>
            <strong>Báo cáo TL / GL cho phụ huynh</strong>
            <small>Mỗi tuần gồm hai cột Thánh Lễ và Giáo Lý.</small>
          </span>
          <div>
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
            >
              {classes.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
            <label>
              Từ tuần
              <input
                type="week"
                value={fromWeek}
                onChange={(e) => setFromWeek(e.target.value)}
              />
            </label>
            <label>
              Đến tuần
              <input
                type="week"
                value={toWeek}
                onChange={(e) => setToWeek(e.target.value)}
              />
            </label>
            <button
              disabled={exporting || !classId}
              onClick={downloadAttendance}
            >
              <Download size={16} />
              {exporting ? "Đang xuất…" : "Tải XLSX"}
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
