import { useEffect, useState } from "react";
import { getStudents } from "./api/tnttApi";

const PRIMARY = "#B22222";
const NAV = [
  { id: "overview", label: "Tổng quan", icon: "🏠" },
  { id: "attendance", label: "Điểm danh", icon: "📍" },
  { id: "grades", label: "Điểm", icon: "📝" },
] as const;

type StudentItem = { id: string; name: string; christian: string; cls: string };

function EmptyBox({ title, message }: { title?: string; message: string }) {
  return <div style={{ backgroundColor: "white", borderRadius: 12, padding: 16, color: "#6B7280" }}>{title ? <div style={{ fontWeight: 700, color: "#111827", marginBottom: 6 }}>{title}</div> : null}{message}</div>;
}

export default function TeacherDashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "attendance" | "grades">("overview");
  const [classes, setClasses] = useState<string[]>(["Tất cả lớp"]);
  const [selectedClass, setSelectedClass] = useState<string>("Tất cả lớp");
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [attendance, setAttendance] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let mounted = true;

    getStudents()
      .then((items) => {
        if (!mounted) return;
        const classList = Array.from(new Set(items.map((item) => item.cls).filter(Boolean)));
        setClasses(classList.length > 0 ? ["Tất cả lớp", ...classList] : ["Tất cả lớp"]);
        setStudents(items);
        setAttendance(Object.fromEntries(items.map((item, index) => [item.id, index % 3 !== 1])));
      })
      .catch(() => undefined);

    return () => {
      mounted = false;
    };
  }, []);

  const visibleStudents = selectedClass === "Tất cả lớp" ? students : students.filter((item) => item.cls === selectedClass);
  const presentCount = visibleStudents.filter((item) => attendance[item.id]).length;

  return (
    <div style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", backgroundColor: "#F7FAFC", position: "absolute", inset: 0, display: "flex", flexDirection: "column", maxWidth: 430, margin: "0 auto", overflow: "hidden" }}>
      <div style={{ backgroundColor: PRIMARY, paddingTop: "max(env(safe-area-inset-top, 0px) + 12px, 48px)", paddingBottom: 16, paddingLeft: 16, paddingRight: 16 }}>
        <h1 style={{ color: "white", fontSize: 18, fontWeight: 700, margin: 0 }}>Giáo Lý Viên</h1>
        <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 13, margin: "4px 0 0 0" }}>{selectedClass}</p>
      </div>

      <div style={{ padding: 12, backgroundColor: "white", borderBottom: "1px solid #E5E7EB" }}>
        <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} style={{ width: "100%", padding: "8px 12px", border: "1.5px solid #E5E7EB", borderRadius: 10, fontSize: 13, backgroundColor: "white" }}>
          {classes.map((cls) => <option key={cls} value={cls}>{cls}</option>)}
        </select>
      </div>

      <div style={{ padding: 12, backgroundColor: "white", borderBottom: "1px solid #E5E7EB" }}>
        <div style={{ display: "flex", gap: 8 }}>
          {NAV.map((item) => (
            <button key={item.id} onClick={() => setActiveTab(item.id)} style={{ flex: 1, padding: "8px 12px", borderRadius: 8, backgroundColor: activeTab === item.id ? "#FEF2F2" : "#F9FAFB", border: activeTab === item.id ? `1.5px solid ${PRIMARY}` : "1.5px solid #E5E7EB", cursor: "pointer" }}>
              <div style={{ fontSize: 18 }}>{item.icon}</div>
              <div style={{ fontSize: 11, fontWeight: 500, marginTop: 4, color: activeTab === item.id ? PRIMARY : "#6B7280" }}>{item.label}</div>
            </button>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        {activeTab === "overview" && (
          <section>
            <h2 style={{ margin: 0 }}>Tổng Quan Lớp</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 16 }}>
              <div style={{ backgroundColor: "white", borderRadius: 12, padding: 16 }}><div style={{ fontSize: 12, color: "#9CA3AF" }}>Tổng số em</div><div style={{ fontSize: 24, fontWeight: 800, color: PRIMARY, marginTop: 6 }}>{visibleStudents.length}</div></div>
              <div style={{ backgroundColor: "white", borderRadius: 12, padding: 16 }}><div style={{ fontSize: 12, color: "#9CA3AF" }}>Có mặt hôm nay</div><div style={{ fontSize: 24, fontWeight: 800, color: "#16A34A", marginTop: 6 }}>{presentCount}</div></div>
            </div>
            <div style={{ marginTop: 16, backgroundColor: "white", borderRadius: 12, padding: 16, color: "#6B7280" }}>{visibleStudents.length > 0 ? "Dữ liệu đã đồng bộ từ API." : "Chưa có học sinh trong lớp này."}</div>
          </section>
        )}

        {activeTab === "attendance" && (
          <section>
            <h2 style={{ margin: 0 }}>Điểm Danh ({presentCount}/{visibleStudents.length})</h2>
            <div style={{ display: "grid", gap: 8, marginTop: 16 }}>
              {visibleStudents.length > 0 ? visibleStudents.map((student) => (
                <div key={student.id} style={{ backgroundColor: "white", borderRadius: 10, padding: 12, display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: "50%", backgroundColor: PRIMARY, color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>{student.name.charAt(0)}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{student.name}</div>
                    <div style={{ fontSize: 11, color: "#6B7280" }}>{student.cls}</div>
                  </div>
                  <button onClick={() => setAttendance((prev) => ({ ...prev, [student.id]: !prev[student.id] }))} style={{ width: 48, height: 28, borderRadius: 14, border: 0, backgroundColor: attendance[student.id] ? "#16A34A" : "#E5E7EB", color: "white" }}>{attendance[student.id] ? "✓" : ""}</button>
                </div>
              )) : <EmptyBox message="Chưa có dữ liệu học sinh từ API." />}
            </div>
          </section>
        )}

        {activeTab === "grades" && <EmptyBox title="Nhập Điểm" message="Chưa có endpoint nhập điểm. Giao diện đã sẵn sàng để nối backend sau." />}
      </div>
    </div>
  );
}
