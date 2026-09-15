import { useEffect, useRef, useState } from "react";
import { parseExcelFile } from "./utils/importStudents";
import { bulkCreateStudents, createStudent, deleteStudent, getStudents, updateStudent } from "./api/tnttApi";

const PRIMARY = "#B22222";
const SIDEBAR_W = 230;

const NAV = [
  { icon: "📊", label: "Tổng quan", id: "overview" },
  { icon: "👥", label: "Hồ sơ Thiếu nhi", id: "students" },
  { icon: "👨‍🏫", label: "Giáo lý viên", id: "teachers" },
  { icon: "🏫", label: "Quản lý Lớp", id: "classes" },
  { icon: "📈", label: "Báo cáo & Xuất Excel", id: "reports" },
];

const CLASS_OPTIONS = ["Chiên Con 1", "Chiên Con 2", "Nghĩa Sĩ 1", "Nghĩa Sĩ 2", "Hiệp Sĩ A", "Thiếu Nhi 1", "Thiếu Nhi 2"];

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
 π );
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
  cls: string;
  phone: string;
};

interface ModalProps {
  editing: Student | null;
  onClose: () => void;
  onSave: (s: Student) => void;
}

function Modal({ editing, onClose, onSave }: ModalProps) {
  const [form, setForm] = useState<Student>(
    editing ?? { id: `QR-${String(Date.now()).slice(-3)}`, name: "", christian: "", cls: CLASS_OPTIONS[0], phone: "" }
  );
  const set = (k: keyof Student, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const valid = form.name.trim() && form.christian.trim() && form.phone.trim();

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 100,
        backgroundColor: "rgba(0,0,0,0.4)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}
      onClick={onClose}
    >
      <div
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
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#6B7280", display: "block", marginBottom: 5 }}>Lớp</label>
            <select
              value={form.cls}
              onChange={(e) => set("cls", e.target.value)}
              style={{
                width: "100%", border: "1.5px solid #E5E7EB", borderRadius: 10,
                padding: "9px 12px", fontSize: 14, color: "#111827",
                outline: "none", backgroundColor: "white",
              }}
            >
              {CLASS_OPTIONS.map((c) => <option key={c}>{c}</option>)}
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

export default function AdminDashboard() {
  const [activeNav, setActiveNav] = useState("students");
  const [search, setSearch] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [modal, setModal] = useState<"add" | Student | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [importLoading, setImportLoading] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const PAGE_SIZE = 8;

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

    return () => {
      mounted = false;
    };
  }, []);

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.christian.toLowerCase().includes(search.toLowerCase()) ||
      s.cls.toLowerCase().includes(search.toLowerCase()) ||
      s.id.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (!files?.length) return;

    setImportLoading(true);
    setImportMessage("Đang tải file...");

    try {
      const newStudents = [];
      for (const file of Array.from(files)) {
        const parsed = await parseExcelFile(file);
        newStudents.push(...parsed);
      }

      const existing = await getStudents();
      const seen = new Set(existing.map((s) => `${s.name}-${s.cls}`));
      const added = newStudents.filter((s) => !seen.has(`${s.name}-${s.cls}`));

      if (added.length > 0) {
        const created = await bulkCreateStudents(added);
        setStudents((prev) => [...created, ...prev]);
        setImportMessage(`✓ Nhập thành công ${created.length} học sinh!`);
      } else {
        setImportMessage("✓ Không có học sinh mới để nhập.");
      }

      setTimeout(() => setImportMessage(""), 3000);
    } catch (error) {
      setImportMessage("✗ Lỗi: Không thể tải file. Vui lòng kiểm tra định dạng.");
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
      cls: s.cls,
      phone: s.phone,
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
    { label: "Tổng số Thiếu nhi", value: students.length, icon: "👥", color: "#EEF2FF", accent: "#4F46E5" },
    { label: "Tổng số GLV", value: 0, icon: "👨‍🏫", color: "#FEF3C7", accent: "#D97706" },
    { label: "Điểm danh hôm nay", value: "—", icon: "✅", color: "#DCFCE7", accent: "#16A34A" },
  ];

  return (
    <div style={{ display: "flex", height: "100%", fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", backgroundColor: "#F3F4F6" }}>

      {/* Sidebar */}
      <aside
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
            <div style={{
              width: 36, height: 36, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.2)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0,
            }}>✝️</div>
            <div>
              <div style={{ color: "white", fontWeight: 800, fontSize: 14, lineHeight: 1.2 }}>TMT Connect</div>
              <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, fontWeight: 500, marginTop: 1 }}>Admin Portal</div>
            </div>
          </div>
        </div>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", margin: "0 16px" }} />

        {/* Nav */}
        <nav style={{ padding: "12px 8px", flex: 1 }}>
          {NAV.map((item) => {
            const active = activeNav === item.id;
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
                <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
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
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              backgroundColor: "rgba(255,255,255,0.25)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 14, color: "white", fontWeight: 700,
            }}>A</div>
            <div>
              <div style={{ color: "white", fontSize: 12, fontWeight: 600 }}>Admin</div>
              <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 11 }}>Quản trị viên</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, height: "100%", overflow: "hidden" }}>

        {/* Top header */}
        <header style={{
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
              <SearchIcon />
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
              <div style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>Nguyễn Admin</div>
              <div style={{ fontSize: 11, color: "#9CA3AF" }}>Xứ đoàn Trung Mỹ Tây</div>
            </div>
            <div style={{
              width: 38, height: 38, borderRadius: "50%",
              background: `linear-gradient(135deg, ${PRIMARY}, #8B1A1A)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "white", fontWeight: 700, fontSize: 15,
              boxShadow: "0 2px 8px rgba(178,34,34,0.3)",
            }}>N</div>
          </div>
        </header>

        {/* Scrollable body */}
        <main style={{ flex: 1, overflowY: "auto", padding: "24px 28px", scrollbarWidth: "none" }}>

          {/* Page title */}
          <div style={{ marginBottom: 20 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: "#111827", margin: 0 }}>Hồ sơ Thiếu nhi</h1>
            <p style={{ fontSize: 13, color: "#9CA3AF", marginTop: 4 }}>Quản lý danh sách và thông tin học sinh</p>
          </div>

          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
            {STATS.map((s) => (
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
                }}>{s.icon}</div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.04em" }}>{s.label}</div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: s.accent, lineHeight: 1.1, marginTop: 3 }}>{s.value}</div>
                </div>
              </div>
            ))}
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
          <div style={{ backgroundColor: "white", borderRadius: 16, boxShadow: "0 1px 6px rgba(0,0,0,0.07)", overflow: "hidden" }}>
            {/* Table header row */}
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "16px 20px", borderBottom: "1px solid #F3F4F6",
            }}>
              <div>
                <span style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>Danh sách Thiếu nhi</span>
                <span style={{
                  marginLeft: 10, fontSize: 12, fontWeight: 600,
                  backgroundColor: "#F3F4F6", color: "#6B7280",
                  borderRadius: 20, padding: "2px 10px",
                }}>{filtered.length} học sinh</span>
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
                <span style={{ fontSize: 16 }}>📥</span> {importLoading ? "Đang nhập..." : "Nhập Excel"}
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
                    {["Mã QR", "Họ và tên", "Tên Thánh", "Lớp", "SĐT Phụ huynh", "Thao tác"].map((h, i) => (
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
                      {/* QR ID */}
                      <td style={{ padding: "13px 16px", whiteSpace: "nowrap" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <QrIcon />
                          <span style={{ fontSize: 12, fontWeight: 600, color: "#6B7280", fontFamily: "monospace" }}>{s.id}</span>
                        </div>
                      </td>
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
                      {/* Christian name */}
                      <td style={{ padding: "13px 16px", color: "#6B7280" }}>{s.christian}</td>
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
                Hiển thị {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} / {filtered.length}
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
        </main>
      </div>

      {/* Add / Edit Modal */}
      {modal !== null && (
        <Modal
          editing={typeof modal === "object" ? modal : null}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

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
            <div style={{ fontSize: 36, marginBottom: 12 }}>🗑️</div>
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
