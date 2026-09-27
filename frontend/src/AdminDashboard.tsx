import { useEffect, useRef, useState } from "react";
import { parseExcelFile } from "./utils/importStudents";
import { compareVietnamesePersonNames } from "./utils/vietnameseSort";
import { bulkCreateStudents, createStudent, deleteStudent, getAcademicYears, getClasses, getManagedUsers, getStudents, updateStudent, type ClassItem, type CurrentUser } from "./api/tnttApi";
import UserManagement from "./UserManagement";
import ClassManagement from "./ClassManagement";
import StudentQrDialog from "./StudentQrDialog";
import { AttendanceOperations, GradeOperations, ReportsOperations } from "./OperationsPanels";
import {
  BookOpenCheck, CalendarDays, ChevronRight, CircleHelp, Download,
  FileBarChart, GraduationCap, LayoutDashboard, Plus, QrCode, Search,
  LogOut, ShieldCheck, Sparkles, Trash2, Upload, Users, UsersRound
} from "lucide-react";
import "./admin-design.css";

const PRIMARY = "#B22222";
const SIDEBAR_W = 230;

const NAV = [
  { icon: LayoutDashboard, label: "Tổng quan", id: "overview" },
  { icon: UsersRound, label: "Hồ sơ Thiếu nhi", id: "students" },
  { icon: ShieldCheck, label: "Tài khoản & phân quyền", id: "teachers" },
  { icon: GraduationCap, label: "Quản lý Lớp", id: "classes" },
  { icon: BookOpenCheck, label: "Chuyên cần", id: "attendance" },
  { icon: GraduationCap, label: "Điểm số", id: "grades" },
  { icon: FileBarChart, label: "Báo cáo & Xuất Excel", id: "reports" },
];

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}
function EditIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}
function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
      <path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
    </svg>
  );
}
function XIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
function QrIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
      <rect x="3" y="14" width="7" height="7" rx="1"/>
      <path d="M14 14h2v2h-2zM18 14h3M14 18h2M18 18h3v3M14 21h2"/>
    </svg>
  );
}

type Student = {
  id: string;
  name: string;
  christian: string;
  gender?: string;
  dateOfBirth?: string;
  notes?: string;
  cls: string;
  phone: string;
  classGroupId?: string;
};

interface ModalProps {
  editing: Student | null;
  onClose: () => void;
  onSave: (s: Student) => void;
  classes: ClassItem[];
}

function Modal({ editing, onClose, onSave, classes }: ModalProps) {
  const [form, setForm] = useState<Student>(
    editing ?? { id: `QR-${String(Date.now()).slice(-3)}`, name: "", christian: "", gender: "", dateOfBirth: "", notes: "", cls: classes[0]?.name ?? "", phone: "", classGroupId: classes[0]?.id }
  );
  const set = (k: keyof Student, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const valid = form.name.trim() && form.classGroupId;

  return (
    <div className="student-modal-backdrop"
      style={{
        position: "fixed", inset: 0, zIndex: 100,
        backgroundColor: "rgba(0,0,0,0.4)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}
      onClick={onClose}
    >
      <div className="student-modal"
        style={{
          backgroundColor: "white", borderRadius: 20, padding: 28, width: 420,
          boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <h2 style={{ fontSize: 17, fontWeight: 700, color: "#111827" }}>
            {editing ? "Chỉnh sửa thiếu nhi" : "Thêm thiếu nhi mới"}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}>
            <XIcon />
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {(["name", "christian", "phone"] as const).map((field) => (
            <div key={field}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#6B7280", display: "block", marginBottom: 5 }}>
                {{ name: "Họ và tên", christian: "Tên Thánh", phone: "SĐT Phụ huynh" }[field]}
              </label>
              <input
                value={form[field]}
                onChange={(e) => set(field, e.target.value)}
                style={{
                  width: "100%", boxSizing: "border-box",
                  border: "1.5px solid #E5E7EB", borderRadius: 10,
                  padding: "9px 12px", fontSize: 14, color: "#111827",
                  outline: "none",
                }}
                onFocus={(e) => (e.target.style.borderColor = PRIMARY)}
                onBlur={(e) => (e.target.style.borderColor = "#E5E7EB")}
              />
            </div>
          ))}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div><label style={{ fontSize: 12, fontWeight: 600, color: "#6B7280", display: "block", marginBottom: 5 }}>Giới tính</label><select value={form.gender ?? ""} onChange={e => set("gender", e.target.value)} style={{ width: "100%", padding: "9px 12px", border: "1.5px solid #E5E7EB", borderRadius: 10, background: "white" }}><option value="">Chưa rõ</option><option value="Nam">Nam</option><option value="Nữ">Nữ</option></select></div>
            <div><label style={{ fontSize: 12, fontWeight: 600, color: "#6B7280", display: "block", marginBottom: 5 }}>Ngày sinh</label><input type="date" value={form.dateOfBirth ?? ""} onChange={e => set("dateOfBirth", e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: "9px 12px", border: "1.5px solid #E5E7EB", borderRadius: 10 }} /></div>
          </div>
          <div><label style={{ fontSize: 12, fontWeight: 600, color: "#6B7280", display: "block", marginBottom: 5 }}>Ghi chú</label><textarea value={form.notes ?? ""} onChange={e => set("notes", e.target.value)} rows={2} style={{ width: "100%", boxSizing: "border-box", padding: "9px 12px", border: "1.5px solid #E5E7EB", borderRadius: 10, resize: "vertical" }} /></div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#6B7280", display: "block", marginBottom: 5 }}>Lớp</label>
            <select
              value={form.classGroupId ?? ""}
              onChange={(e) => { const item = classes.find(c => c.id === e.target.value); setForm(f => ({ ...f, classGroupId: e.target.value, cls: item?.name ?? "" })); }}
              style={{
                width: "100%", border: "1.5px solid #E5E7EB", borderRadius: 10,
                padding: "9px 12px", fontSize: 14, color: "#111827",
                outline: "none", backgroundColor: "white",
              }}
            >
              <option value="" disabled>Chọn lớp</option>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.nganh}</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1, padding: "10px 0", borderRadius: 10, border: "1.5px solid #E5E7EB",
              background: "white", fontSize: 14, fontWeight: 600, color: "#374151", cursor: "pointer",
            }}
          >
            Hủy
          </button>
          <button
            onClick={() => valid && onSave(form)}
            style={{
              flex: 1, padding: "10px 0", borderRadius: 10, border: "none",
              backgroundColor: valid ? PRIMARY : "#E5E7EB",
              fontSize: 14, fontWeight: 600, color: "white", cursor: valid ? "pointer" : "not-allowed",
              transition: "background 0.15s",
            }}
          >
            {editing ? "Lưu thay đổi" : "Thêm mới"}
          </button>
        </div>
      </div>
    </div>
  );
}

type AdminDashboardProps = {
  currentUser: CurrentUser;
  onLogout: () => void;
};

function Overview({
  studentCount,
  teacherCount,
  classItems,
  onNavigate,
  isAdmin,
}: {
  studentCount: number;
  teacherCount: number;
  classItems: ClassItem[];
  onNavigate: (id: string) => void;
  isAdmin: boolean;
}) {
  const metrics = [
    { label: "Thiếu nhi", value: studentCount, detail: "Hồ sơ đang quản lý", icon: UsersRound },
    { label: "Giáo lý viên", value: teacherCount, detail: "Tài khoản đang hoạt động", icon: Users },
    { label: "Lớp hiện hành", value: classItems.length, detail: "Trong niên khóa hiện tại", icon: GraduationCap },
  ];

  return (
    <section className="command-overview" aria-labelledby="overview-title">
      <div className="overview-heading">
        <div>
          <h1 id="overview-title">Tổng quan điều hành</h1>
          <p>Nắm nhanh tình hình xứ đoàn và tiếp tục công việc quan trọng.</p>
        </div>
        <button className="quiet-action" type="button" onClick={() => onNavigate("classes")}>
          <CalendarDays size={17} /> Niên khóa hiện tại <ChevronRight size={16} />
        </button>
      </div>

      <div className="operations-band">
        <div className="operations-intro">
          <span className="status-dot" aria-hidden="true" />
          <div><strong>Hệ thống sẵn sàng</strong><span>Dữ liệu quản lý đang được đồng bộ</span></div>
        </div>
        <div className="metric-strip">
          {metrics.map(({ label, value, detail, icon: Icon }) => (
            <div className="metric-cell" key={label}>
              <Icon size={19} aria-hidden="true" />
              <div><span>{label}</span><strong>{value.toLocaleString("vi-VN")}</strong><small>{detail}</small></div>
            </div>
          ))}
        </div>
      </div>

      <div className="overview-grid">
        <article className="action-panel">
          <div className="panel-heading">
            <div><h2>Bắt đầu công việc</h2><p>Các tác vụ được dùng thường xuyên nhất.</p></div>
            <Sparkles size={20} aria-hidden="true" />
          </div>
          <div className="action-list">
            <button type="button" onClick={() => onNavigate("students")}>
              <span className="action-icon"><Plus size={19} /></span>
              <span><strong>Thêm hoặc nhập thiếu nhi</strong><small>Cập nhật hồ sơ từ Excel theo từng lớp</small></span>
              <ChevronRight size={18} />
            </button>
            <button type="button" onClick={() => onNavigate("classes")}>
              <span className="action-icon"><BookOpenCheck size={19} /></span>
              <span><strong>Phân công giáo lý viên</strong><small>Sắp xếp GLV phụ trách và GLV chính</small></span>
              <ChevronRight size={18} />
            </button>
            <button type="button" onClick={() => onNavigate(isAdmin ? "teachers" : "attendance")}>
              <span className="action-icon">{isAdmin ? <ShieldCheck size={19} /> : <BookOpenCheck size={19} />}</span>
              <span><strong>{isAdmin ? "Quản lý tài khoản" : "Theo dõi chuyên cần"}</strong><small>{isAdmin ? "Cấp quyền BĐH và GLV an toàn" : "Xem và điều chỉnh điểm danh theo lớp"}</small></span>
              <ChevronRight size={18} />
            </button>
          </div>
        </article>

        <aside className="readiness-panel">
          <div className="panel-heading"><div><h2>Mức độ sẵn sàng</h2><p>Kiểm tra dữ liệu trước khi vận hành.</p></div></div>
          <div className="readiness-list">
            <div><span><GraduationCap size={17} /> Danh sách lớp</span><strong>{classItems.length ? "Đã thiết lập" : "Cần thiết lập"}</strong></div>
            <div><span><UsersRound size={17} /> Hồ sơ thiếu nhi</span><strong>{studentCount ? `${studentCount} hồ sơ` : "Chưa có dữ liệu"}</strong></div>
            <div><span><Users size={17} /> Tài khoản GLV</span><strong>{teacherCount ? `${teacherCount} tài khoản` : "Cần bổ sung"}</strong></div>
          </div>
          <button className="support-link" type="button"><CircleHelp size={17} /> Hướng dẫn chuẩn bị dữ liệu</button>
        </aside>
      </div>
    </section>
  );
}

export default function AdminDashboard({ currentUser, onLogout }: AdminDashboardProps) {
  const isAdmin = currentUser.roles.includes("SUPER_ADMIN");
  const visibleNav = NAV.filter(item => isAdmin ? item.id !== "attendance" : item.id !== "teachers");
  const [activeNav, setActiveNav] = useState("overview");
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [classItems, setClassItems] = useState<ClassItem[]>([]);
  const [glvCount, setGlvCount] = useState(0);
  const [modal, setModal] = useState<"add" | Student | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [qrStudent, setQrStudent] = useState<Student | null>(null);
  const [page, setPage] = useState(1);
  const [importLoading, setImportLoading] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let mounted = true;

    getStudents()
      .then((items) => {
        if (mounted) {
          setStudents(items);
        }
      })
      .catch(() => {
        if (mounted) {
          setStudents([]);
        }
      });

    getAcademicYears().then((years) => {
      const current = years.find((year) => year.isCurrent) ?? years[0];
      return current ? getClasses(current.id) : [];
    }).then((items) => mounted && setClassItems(items.filter((item) => item.isActive))).catch(() => undefined);
    if (isAdmin) getManagedUsers().then(users => mounted && setGlvCount(users.filter(user => user.status === 1 && user.roles.includes("TEACHER")).length)).catch(() => undefined);

    return () => {
      mounted = false;
    };
  }, [activeNav, isAdmin]);

  useEffect(() => {
    if (!isAdmin) setGlvCount(new Set(classItems.flatMap(item => item.teachers.map(teacher => teacher.userId))).size);
  }, [classItems, isAdmin]);

  useEffect(() => {
    if (!classItems.length) {
      setClassFilter("");
      return;
    }
    if (!classItems.some(item => item.id === classFilter)) {
      setClassFilter(classItems[0].id);
      setPage(1);
    }
  }, [classItems, classFilter]);

  const filtered = students.filter(
    (s) => (!classFilter || s.classGroupId === classFilter) && (
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.christian.toLowerCase().includes(search.toLowerCase()) ||
      s.cls.toLowerCase().includes(search.toLowerCase()) ||
      s.id.toLowerCase().includes(search.toLowerCase())
    )
  ).sort((a, b) => compareVietnamesePersonNames(a.name, b.name));
  const totalPages = 1;
  const paged = filtered;

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (!files?.length) return;

    setImportLoading(true);
    setImportMessage("Đang tải file...");

    try {
      const years = await getAcademicYears();
      const currentYear = years.find(year => year.isCurrent) ?? years[0];
      const latestClasses = currentYear ? (await getClasses(currentYear.id)).filter(item => item.isActive) : [];
      setClassItems(latestClasses);

      const newStudents = [];
      for (const file of Array.from(files)) {
        const parsed = await parseExcelFile(file);
        newStudents.push(...parsed);
      }

      const prepared = newStudents.map((student) => {
        const key = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
        const classItem = latestClasses.find((item) => key(item.name) === key(student.cls));
        if (!classItem) throw new Error(`Không tìm thấy lớp ${student.cls}`);
        return { ...student, classGroupId: classItem.id };
      });

      const existing = await getStudents();
      const seen = new Set(existing.map((s) => `${s.name}-${s.cls}`));
      const added = prepared.filter((s) => !seen.has(`${s.name}-${s.cls}`));

      if (added.length > 0) {
        await bulkCreateStudents(added);
        const refreshed = await getStudents();
        setStudents(refreshed);
        setImportMessage(`✓ Nhập thành công ${added.length} thiếu nhi!`);
      } else {
        setImportMessage("✓ Không có thiếu nhi mới để nhập.");
      }

      setTimeout(() => setImportMessage(""), 3000);
    } catch (error) {
      setImportMessage(`Lỗi nhập file: ${error instanceof Error ? error.message : "Vui lòng kiểm tra định dạng."}`);
      setTimeout(() => setImportMessage(""), 3000);
    } finally {
      setImportLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  function handleSave(s: Student) {
    const payload = {
      name: s.name,
      christian: s.christian,
      gender: s.gender,
      dateOfBirth: s.dateOfBirth,
      notes: s.notes,
      cls: s.cls,
      phone: s.phone,
      classGroupId: s.classGroupId,
    };

    const action = typeof modal === "object" && modal !== null
      ? updateStudent(s.id, payload)
      : createStudent(payload);

    action
      .then((savedStudent) => {
        setStudents((prev) =>
          typeof modal === "object" && modal !== null
            ? prev.map((x) => (x.id === savedStudent.id ? savedStudent : x))
            : [savedStudent, ...prev]
        );
        setModal(null);
      })
      .catch(() => setImportMessage("✗ Lưu thất bại. Vui lòng thử lại."));
  }

  function handleDelete(id: string) {
    deleteStudent(id)
      .then(() => {
        setStudents((prev) => prev.filter((s) => s.id !== id));
        setDeleteId(null);
      })
      .catch(() => setImportMessage("✗ Xóa thất bại. Vui lòng thử lại."));
  }

  const STATS = [
    { label: "Tổng số Thiếu nhi", value: students.length, icon: UsersRound, color: "#F4EDEE", accent: "#9F1D2C" },
    { label: "Tổng số GLV", value: glvCount, icon: Users, color: "#EEF2F7", accent: "#334155" },
    { label: "Điểm danh hôm nay", value: "—", icon: BookOpenCheck, color: "#EDF6F2", accent: "#167A5B" },
  ];

  return (
    <div className={`pastoral-shell ${isAdmin ? "admin-theme" : "bdh-theme"}`} style={{ display: "flex", height: "100%", fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", backgroundColor: "#F3F4F6" }}>

      {/* Sidebar */}
      <aside
        className="pastoral-sidebar"
        style={{
          width: SIDEBAR_W, flexShrink: 0,
          backgroundColor: PRIMARY,
          display: "flex", flexDirection: "column",
          height: "100%", overflowY: "auto", overflowX: "hidden",
        }}
      >
        {/* Logo */}
        <div style={{ padding: "28px 20px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="brand-mark" aria-hidden="true"><span>+</span></div>
            <div>
              <div style={{ color: "white", fontWeight: 800, fontSize: 14, lineHeight: 1.2 }}>TMT Connect</div>
              <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, fontWeight: 500, marginTop: 1 }}>{isAdmin ? "Admin Portal" : "Ban Điều hành"}</div>
            </div>
          </div>
        </div>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", margin: "0 16px" }} />

        {/* Nav */}
        <nav style={{ padding: "12px 8px", flex: 1 }}>
          {visibleNav.map((item) => {
            const active = activeNav === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveNav(item.id)}
                style={{
                  display: "flex", alignItems: "center", gap: 10, width: "100%",
                  padding: "10px 12px", borderRadius: 10, marginBottom: 2,
                  border: "none", cursor: "pointer", textAlign: "left",
                  backgroundColor: active ? "rgba(255,255,255,0.18)" : "transparent",
                  transition: "background 0.15s",
                }}
              >
                <Icon size={18} strokeWidth={active ? 2.3 : 1.8} aria-hidden="true" />
                <span style={{
                  fontSize: 13.5, fontWeight: active ? 600 : 400,
                  color: active ? "white" : "rgba(255,255,255,0.7)",
                }}>{item.label}</span>
                {active && (
                  <span style={{
                    marginLeft: "auto", width: 6, height: 6, borderRadius: "50%",
                    backgroundColor: "white", flexShrink: 0,
                  }} />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom user */}
        <div style={{ padding: "16px", borderTop: "1px solid rgba(255,255,255,0.12)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div className="role-avatar-small" style={{
              width: 32, height: 32, borderRadius: "50%",
              backgroundColor: "rgba(255,255,255,0.25)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 14, color: "white", fontWeight: 700,
            }}>{currentUser.displayName.charAt(0).toUpperCase()}</div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ color: "white", fontSize: 12, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{currentUser.displayName}</div>
              <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 11 }}>{isAdmin ? "Super Admin" : "Ban Điều hành"}</div>
            </div>
          </div>
          <button onClick={onLogout} style={{ width: "100%", marginTop: 12, padding: "8px 10px", borderRadius: 9, border: "1px solid rgba(255,255,255,.25)", background: "rgba(255,255,255,.1)", color: "white", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Đăng xuất</button>
        </div>
      </aside>

      {/* Main */}
      <div className="pastoral-workspace" style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, height: "100%", overflow: "hidden" }}>

        {/* Top header */}
        <header className="pastoral-topbar" style={{
          height: 64, flexShrink: 0,
          backgroundColor: "white",
          borderBottom: "1px solid #E5E7EB",
          display: "flex", alignItems: "center",
          paddingLeft: 28, paddingRight: 24, gap: 16,
          boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
        }}>
          <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
            <div style={{
              display: "flex", alignItems: "center", gap: 8,
              backgroundColor: "#F9FAFB", border: "1.5px solid #E5E7EB",
              borderRadius: 10, paddingLeft: 12, paddingRight: 12,
              width: "100%", maxWidth: 420,
            }}>
              <Search size={17} aria-hidden="true" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Tìm kiếm theo tên, lớp, mã QR..."
                style={{
                  flex: 1, border: "none", outline: "none",
                  backgroundColor: "transparent", fontSize: 14, color: "#374151",
                  padding: "8px 0",
                }}
              />
            </div>
          </div>

          {/* Avatar */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{currentUser.displayName}</div>
              <div style={{ fontSize: 11, color: "#9CA3AF" }}>Xứ đoàn Trung Mỹ Tây</div>
            </div>
            <div className="role-avatar" style={{
              width: 38, height: 38, borderRadius: "50%",
              background: `linear-gradient(135deg, ${PRIMARY}, #8B1A1A)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "white", fontWeight: 700, fontSize: 15,
              boxShadow: "0 2px 8px rgba(178,34,34,0.3)",
            }}>{currentUser.displayName.charAt(0).toUpperCase()}</div>
            <button className="admin-mobile-logout" onClick={onLogout} aria-label="Đăng xuất"><LogOut size={18} /></button>
          </div>
        </header>

        {/* Scrollable body */}
        <main className="pastoral-main" style={{ flex: 1, overflowY: "auto", padding: "24px 28px", scrollbarWidth: "none" }}>
          {activeNav === "overview" ? (
            <Overview studentCount={students.length} teacherCount={glvCount} classItems={classItems} onNavigate={setActiveNav} isAdmin={isAdmin} />
          ) : activeNav === "teachers" && isAdmin ? <UserManagement /> : activeNav === "classes" ? <ClassManagement /> : activeNav === "attendance" ? <AttendanceOperations /> : activeNav === "grades" ? <GradeOperations /> : activeNav === "reports" ? <ReportsOperations students={students} classes={classItems} /> : <>

          {/* Page title */}
          <div style={{ marginBottom: 20 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: "#111827", margin: 0 }}>Hồ sơ Thiếu nhi</h1>
            <p style={{ fontSize: 13, color: "#9CA3AF", marginTop: 4 }}>Quản lý danh sách và thông tin học sinh</p>
          </div>

          {/* Stats */}
          <div className="pastoral-summary" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
            {STATS.map((s) => {
              const StatIcon = s.icon;
              return (
              <div key={s.label} style={{
                backgroundColor: "white", borderRadius: 16, padding: "18px 20px",
                boxShadow: "0 1px 6px rgba(0,0,0,0.07)",
                display: "flex", alignItems: "center", gap: 14,
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 14,
                  backgroundColor: s.color,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 22, flexShrink: 0,
                }}><StatIcon size={22} aria-hidden="true" /></div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.04em" }}>{s.label}</div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: s.accent, lineHeight: 1.1, marginTop: 3 }}>{s.value}</div>
                </div>
              </div>
              );
            })}
          </div>

          {importMessage && (
            <div style={{
              backgroundColor: importMessage.includes("✓") ? "#DCFCE7" : "#FEE2E2",
              color: importMessage.includes("✓") ? "#15803D" : "#B91C1C",
              borderRadius: 10,
              padding: "12px 16px",
              marginBottom: 16,
              fontSize: 13,
              fontWeight: 500,
            }}>
              {importMessage}
            </div>
          )}

          {/* Table card */}
          <div className="pastoral-register" style={{ backgroundColor: "white", borderRadius: 16, boxShadow: "0 1px 6px rgba(0,0,0,0.07)", overflow: "hidden" }}>
            {/* Table header row */}
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "16px 20px", borderBottom: "1px solid #F3F4F6",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <span style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>Danh sách lớp {classItems.find(item => item.id === classFilter)?.name ?? ""}</span>
                <span style={{
                  marginLeft: 10, fontSize: 12, fontWeight: 600,
                  backgroundColor: "#F3F4F6", color: "#6B7280",
                  borderRadius: 20, padding: "2px 10px",
                }}>{filtered.length} học sinh</span>
                <select value={classFilter} onChange={e => { setClassFilter(e.target.value); setPage(1); }} style={{ border: "1px solid #D1D5DB", borderRadius: 9, padding: "7px 10px", background: "white" }}>
                  {!classItems.length && <option value="">Chưa có lớp</option>}
                  {classItems.map(c => <option key={c.id} value={c.id}>{c.name} ({students.filter(s => s.classGroupId === c.id).length})</option>)}
                </select>
              </div>
              <button
                onClick={() => setModal("add")}
                style={{
                  display: "flex", alignItems: "center", gap: 7,
                  backgroundColor: PRIMARY, color: "white",
                  border: "none", borderRadius: 10,
                  padding: "9px 16px", fontSize: 13.5, fontWeight: 600,
                  cursor: "pointer", boxShadow: "0 2px 8px rgba(178,34,34,0.25)",
                  transition: "opacity 0.15s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.88")}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
              >
                <span style={{ fontSize: 16 }}>＋</span> Thêm thiếu nhi mới
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={importLoading}
                style={{
                  display: "flex", alignItems: "center", gap: 7,
                  backgroundColor: "#10B981", color: "white",
                  border: "none", borderRadius: 10,
                  padding: "9px 16px", fontSize: 13.5, fontWeight: 600,
                  cursor: importLoading ? "not-allowed" : "pointer",
                  boxShadow: "0 2px 8px rgba(16,185,129,0.25)",
                  transition: "opacity 0.15s",
                  opacity: importLoading ? 0.7 : 1,
                }}
                onMouseEnter={(e) => !importLoading && (e.currentTarget.style.opacity = "0.88")}
                onMouseLeave={(e) => !importLoading && (e.currentTarget.style.opacity = "1")}
              >
                <Upload size={17} aria-hidden="true" /> {importLoading ? "Đang nhập..." : "Nhập Excel"}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".xlsx,.xls,.csv"
                onChange={handleImportExcel}
                style={{ display: "none" }}
              />
            </div>

            {/* Table */}
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
                <thead>
                  <tr style={{ backgroundColor: "#F9FAFB" }}>
                    {["STT", "Tên Thánh", "Họ và tên", "Lớp", "SĐT Phụ huynh", "Thao tác"].map((h, i) => (
                      <th key={h} style={{
                        padding: "11px 16px", textAlign: i === 5 ? "center" : "left",
                        fontSize: 11.5, fontWeight: 700, color: "#6B7280",
                        textTransform: "uppercase", letterSpacing: "0.05em",
                        whiteSpace: "nowrap", borderBottom: "1px solid #F3F4F6",
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paged.map((s, i) => (
                    <tr
                      key={s.id}
                      style={{
                        borderBottom: i < paged.length - 1 ? "1px solid #F9FAFB" : "none",
                        transition: "background 0.1s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#FAFAFA")}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                    >
                      {/* Alphabetical sequence within the selected class */}
                      <td style={{ padding: "13px 16px", width: 56, color: "#6B7280", fontWeight: 700 }}>{i + 1}</td>
                      {/* Christian name */}
                      <td style={{ padding: "13px 16px", color: "#6B7280" }}>{s.christian}</td>
                      {/* Name */}
                      <td style={{ padding: "13px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{
                            width: 32, height: 32, borderRadius: "50%",
                            background: `hsl(${(s.name.charCodeAt(0) * 37) % 360}, 55%, 55%)`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            color: "white", fontSize: 13, fontWeight: 700, flexShrink: 0,
                          }}>{s.name.split(" ").pop()![0]}</div>
                          <span style={{ fontWeight: 600, color: "#111827" }}>{s.name}</span>
                        </div>
                      </td>
                      {/* Class */}
                      <td style={{ padding: "13px 16px" }}>
                        <span style={{
                          backgroundColor: "#FEF2F2", color: PRIMARY,
                          fontSize: 12, fontWeight: 600,
                          borderRadius: 20, padding: "3px 10px",
                          whiteSpace: "nowrap",
                        }}>{s.cls}</span>
                      </td>
                      {/* Phone */}
                      <td style={{ padding: "13px 16px", color: "#374151", fontFamily: "monospace", fontSize: 13 }}>{s.phone}</td>
                      {/* Actions */}
                      <td style={{ padding: "13px 16px", textAlign: "center" }}>
                        <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
                          <button onClick={() => setQrStudent(s)} title="Quản lý QR điểm danh" className="student-qr-action"><QrCode size={15}/></button>
                          <button
                            onClick={() => setModal(s)}
                            title="Chỉnh sửa"
                            style={{
                              display: "flex", alignItems: "center", justifyContent: "center",
                              width: 32, height: 32, borderRadius: 8, border: "1.5px solid #E5E7EB",
                              backgroundColor: "white", color: "#374151", cursor: "pointer",
                              transition: "all 0.15s",
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#6366F1"; e.currentTarget.style.color = "#6366F1"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#E5E7EB"; e.currentTarget.style.color = "#374151"; }}
                          >
                            <EditIcon />
                          </button>
                          <button
                            onClick={() => setDeleteId(s.id)}
                            title="Xóa"
                            style={{
                              display: "flex", alignItems: "center", justifyContent: "center",
                              width: 32, height: 32, borderRadius: 8, border: "1.5px solid #E5E7EB",
                              backgroundColor: "white", color: "#374151", cursor: "pointer",
                              transition: "all 0.15s",
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.borderColor = PRIMARY; e.currentTarget.style.color = PRIMARY; }}
                            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#E5E7EB"; e.currentTarget.style.color = "#374151"; }}
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {paged.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ padding: "40px 16px", textAlign: "center", color: "#9CA3AF", fontSize: 14 }}>
                        Không tìm thấy kết quả nào.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "12px 20px", borderTop: "1px solid #F3F4F6",
            }}>
              <span style={{ fontSize: 13, color: "#6B7280" }}>
                Hiển thị toàn bộ {filtered.length} thiếu nhi · sắp xếp theo tên A–Z
              </span>
              <div style={{ display: "flex", gap: 6 }}>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    style={{
                      width: 32, height: 32, borderRadius: 8, border: "1.5px solid",
                      borderColor: p === page ? PRIMARY : "#E5E7EB",
                      backgroundColor: p === page ? PRIMARY : "white",
                      color: p === page ? "white" : "#374151",
                      fontSize: 13, fontWeight: 600, cursor: "pointer",
                    }}
                  >{p}</button>
                ))}
              </div>
            </div>
          </div>
          </>}
        </main>
      </div>

      {/* Add / Edit Modal */}
      {modal !== null && (
        <Modal
          editing={typeof modal === "object" ? modal : null}
          onClose={() => setModal(null)}
          onSave={handleSave}
          classes={classItems}
        />
      )}

      {qrStudent && <StudentQrDialog student={qrStudent} onClose={() => setQrStudent(null)} />}

      {/* Delete confirm */}
      {deleteId && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 100,
            backgroundColor: "rgba(0,0,0,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
          onClick={() => setDeleteId(null)}
        >
          <div
            style={{
              backgroundColor: "white", borderRadius: 20, padding: 28, width: 360,
              boxShadow: "0 20px 60px rgba(0,0,0,0.2)", textAlign: "center",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ width: 48, height: 48, margin: "0 auto 12px", borderRadius: 13, display: "grid", placeItems: "center", background: "#F8EDEF", color: PRIMARY }}><Trash2 size={22} aria-hidden="true" /></div>
            <h3 style={{ fontSize: 17, fontWeight: 700, color: "#111827", marginBottom: 8 }}>Xác nhận xóa</h3>
            <p style={{ fontSize: 14, color: "#6B7280", marginBottom: 20 }}>
              Bạn có chắc chắn muốn xóa học sinh này? Hành động này không thể hoàn tác.
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={() => setDeleteId(null)}
                style={{
                  flex: 1, padding: "10px 0", borderRadius: 10, border: "1.5px solid #E5E7EB",
                  background: "white", fontSize: 14, fontWeight: 600, color: "#374151", cursor: "pointer",
                }}
              >Hủy</button>
              <button
                onClick={() => handleDelete(deleteId)}
                style={{
                  flex: 1, padding: "10px 0", borderRadius: 10, border: "none",
                  backgroundColor: PRIMARY, fontSize: 14, fontWeight: 600, color: "white", cursor: "pointer",
                }}
              >Xóa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
