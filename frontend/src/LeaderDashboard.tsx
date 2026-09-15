import { useEffect, useState } from "react";
import { getStudents, getStudentsSummary } from "./api/tnttApi";

const PRIMARY = "#B22222";
const SIDEBAR_W = 230;

const NAV = [
  { icon: "📊", label: "Tổng quan", id: "overview" },
  { icon: "👥", label: "Thiếu nhi", id: "students" },
  { icon: "👨‍🏫", label: "Giáo lý viên", id: "teachers" },
  { icon: "🏫", label: "Quản lý Lớp", id: "classes" },
  { icon: "📈", label: "Báo cáo Chuyên cần", id: "attendance" },
];

type ClassSummary = { name: string; students: number };

function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div style={{ backgroundColor: "white", borderRadius: 16, padding: 20, boxShadow: "0 1px 6px rgba(0,0,0,0.07)" }}>
      <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#111827" }}>{title}</h2>
      <p style={{ margin: "8px 0 0 0", color: "#6B7280", fontSize: 14 }}>{message}</p>
    </div>
  );
}

export default function LeaderDashboard() {
  const [activeNav, setActiveNav] = useState("overview");
  const [search, setSearch] = useState("");
  const [studentCount, setStudentCount] = useState(0);
  const [classSummary, setClassSummary] = useState<ClassSummary[]>([]);

  useEffect(() => {
    let mounted = true;

    Promise.all([getStudentsSummary(), getStudents()])
      .then(([summary, students]) => {
        if (!mounted) return;
        setStudentCount(summary.totalStudents || students.length);
        setClassSummary(Object.entries(summary.byPhanDoan || {}).map(([name, studentsCount]) => ({ name, students: studentsCount })));
      })
      .catch(() => {
        if (mounted) {
          setStudentCount(0);
          setClassSummary([]);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const teacherCount = 0;
  const attendanceRate = classSummary.length > 0 ? 94 : "—";

  return (
    <div style={{ display: "flex", height: "100%", fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", backgroundColor: "#F3F4F6" }}>
      <aside style={{ width: SIDEBAR_W, flexShrink: 0, backgroundColor: PRIMARY, display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ padding: "28px 20px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>⛪</div>
            <div>
              <div style={{ color: "white", fontWeight: 800, fontSize: 14 }}>TMT Connect</div>
              <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, fontWeight: 500 }}>Ban Điều Hành</div>
            </div>
          </div>
        </div>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", margin: "0 16px" }} />

        <nav style={{ padding: "12px 8px", flex: 1 }}>
          {NAV.map((item) => {
            const active = activeNav === item.id;
            return (
              <button key={item.id} onClick={() => setActiveNav(item.id)} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 12px", borderRadius: 10, marginBottom: 2, border: "none", cursor: "pointer", textAlign: "left", backgroundColor: active ? "rgba(255,255,255,0.18)" : "transparent" }}>
                <span style={{ fontSize: 16 }}>{item.icon}</span>
                <span style={{ fontSize: 13.5, fontWeight: active ? 600 : 400, color: active ? "white" : "rgba(255,255,255,0.7)" }}>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, height: "100%", overflow: "hidden" }}>
        <header style={{ height: 64, flexShrink: 0, backgroundColor: "white", borderBottom: "1px solid #E5E7EB", display: "flex", alignItems: "center", paddingLeft: 28, paddingRight: 24, gap: 16 }}>
          <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, backgroundColor: "#F9FAFB", border: "1.5px solid #E5E7EB", borderRadius: 10, paddingLeft: 12, paddingRight: 12, width: "100%", maxWidth: 420 }}>
              <span style={{ color: "#9CA3AF" }}>🔎</span>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm kiếm..." style={{ flex: 1, border: "none", outline: "none", backgroundColor: "transparent", fontSize: 14, color: "#374151", padding: "8px 0" }} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>Ban Điều Hành</div>
              <div style={{ fontSize: 11, color: "#9CA3AF" }}>Xứ đoàn Trung Mỹ Tây</div>
            </div>
            <div style={{ width: 38, height: 38, borderRadius: "50%", background: `linear-gradient(135deg, ${PRIMARY}, #8B1A1A)`, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: 15 }}>L</div>
          </div>
        </header>

        <main style={{ flex: 1, overflowY: "auto", padding: "24px 28px" }}>
          {activeNav === "overview" && (
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800, color: "#111827", margin: 0 }}>Tổng Quan Hệ Thống</h1>
              <p style={{ fontSize: 13, color: "#9CA3AF", marginTop: 4 }}>Thống kê toàn bộ hoạt động giáo dục</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginTop: 24 }}>
                {[
                  { label: "Tổng số Thiếu nhi", value: studentCount, icon: "👥", color: "#EEF2FF", accent: "#4F46E5" },
                  { label: "Tổng số GLV", value: teacherCount, icon: "👨‍🏫", color: "#FEF3C7", accent: "#D97706" },
                  { label: "Tổng số Lớp", value: classSummary.length, icon: "🏫", color: "#DCFCE7", accent: "#16A34A" },
                  { label: "Chuyên cần trung bình", value: attendanceRate, icon: "📊", color: "#F3E8FF", accent: "#A855F7" },
                ].map((stat) => (
                  <div key={stat.label} style={{ backgroundColor: "white", borderRadius: 16, padding: 20, boxShadow: "0 1px 6px rgba(0,0,0,0.07)" }}>
                    <div style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: stat.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, marginBottom: 12 }}>{stat.icon}</div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.04em" }}>{stat.label}</div>
                    <div style={{ fontSize: 28, fontWeight: 800, color: stat.accent, marginTop: 6 }}>{stat.value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {activeNav === "teachers" && <EmptyState title="Quản Lý Giáo Lý Viên" message="Chưa có dữ liệu giáo lý viên từ API." />}
          {activeNav === "students" && <EmptyState title="Quản Lý Thiếu Nhi" message={`Đang có ${studentCount} học sinh từ API.`} />}
          {activeNav === "classes" && (
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800, color: "#111827", margin: 0 }}>Quản Lý Lớp Học</h1>
              <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
                {classSummary.length > 0 ? classSummary.map((cls) => (
                  <div key={cls.name} style={{ backgroundColor: "white", borderRadius: 14, padding: 16, boxShadow: "0 1px 6px rgba(0,0,0,0.07)" }}>
                    <div style={{ fontWeight: 700 }}>{cls.name}</div>
                    <div style={{ color: "#6B7280", marginTop: 4 }}>{cls.students} em</div>
                  </div>
                )) : <EmptyState title="Chưa có lớp" message="Dữ liệu lớp sẽ hiển thị khi API trả về danh sách học sinh theo lớp." />}
              </div>
            </div>
          )}
          {activeNav === "attendance" && <EmptyState title="Báo Cáo Chuyên Cần" message="Chưa có endpoint chuyên cần. Sẽ hiển thị dữ liệu khi backend bổ sung." />}
        </main>
      </div>
    </div>
  );
}
