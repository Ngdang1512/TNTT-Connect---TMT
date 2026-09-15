import { useEffect, useMemo, useState, type ReactNode } from "react";
import { getStudents } from "./api/tnttApi";

const PRIMARY = "#B22222";

const TABS = [
  { id: "overview", label: "Tổng quan", icon: "🏠" },
  { id: "attendance", label: "Chuyên cần", icon: "📅" },
  { id: "grades", label: "Điểm số", icon: "📊" },
  { id: "messages", label: "Thông báo", icon: "🔔" },
] as const;

function Card({ title, message }: { title: string; message: ReactNode }) {
  return <div style={{ backgroundColor: "white", borderRadius: 24, padding: 20, marginBottom: 12, boxShadow: "0 2px 16px rgba(0,0,0,0.08)" }}><div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>{title}</div><div style={{ color: "#374151", fontSize: 14 }}>{message}</div></div>;
}

export default function ParentDashboard() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]["id"]>("overview");
  const [studentName, setStudentName] = useState("Chưa có dữ liệu");
  const [studentClass, setStudentClass] = useState("Chưa có lớp");
  const [studentInitial, setStudentInitial] = useState("?");
  const [studentLoaded, setStudentLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;

    getStudents()
      .then((items) => {
        if (!mounted) return;
        const firstStudent = items[0];
        if (!firstStudent) return;
        setStudentName(firstStudent.name || "Chưa có dữ liệu");
        setStudentClass(firstStudent.cls || "Chưa có lớp");
        setStudentInitial((firstStudent.name?.trim()?.charAt(0) || "?").toUpperCase());
        setStudentLoaded(true);
      })
      .catch(() => undefined);

    return () => {
      mounted = false;
    };
  }, []);

  const quickStats = useMemo(() => [
    { label: "Trạng thái", value: studentLoaded ? "Đã đồng bộ" : "Đang chờ", accent: studentLoaded ? "#15803D" : "#D97706" },
    { label: "Đi học lễ", value: "—", accent: "#4F46E5" },
    { label: "Đi học giáo lý", value: "—", accent: "#A855F7" },
  ], [studentLoaded]);

  return (
    <div style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", backgroundColor: "#F8FAFC", position: "absolute", inset: 0, maxWidth: 430, margin: "0 auto", overflowY: "auto", overflowX: "hidden" }}>
      <div style={{ background: `linear-gradient(135deg, ${PRIMARY} 0%, #8B1A1A 100%)`, paddingTop: "max(env(safe-area-inset-top, 0px) + 20px, 52px)", paddingBottom: 24, paddingLeft: 20, paddingRight: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 24 }}>{studentInitial}</div>
          <div>
            <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 11, fontWeight: 500, letterSpacing: "0.04em", textTransform: "uppercase", margin: 0 }}>Tra cứu học tập</p>
            <h1 style={{ color: "white", fontSize: 16, fontWeight: 700, margin: "2px 0 0 0" }}>Xứ đoàn Trung Mỹ Tây</h1>
            <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 12, margin: "4px 0 0 0" }}>{studentName}</p>
          </div>
        </div>
      </div>

      <div style={{ padding: "12px 16px 0" }}>
        <div style={{ display: "flex", gap: 8, backgroundColor: "white", padding: 8, borderRadius: 16, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: 1,
                border: 0,
                backgroundColor: activeTab === tab.id ? "#FEF2F2" : "transparent",
                borderRadius: 12,
                padding: "10px 8px",
                cursor: "pointer",
                color: activeTab === tab.id ? PRIMARY : "#6B7280",
                fontWeight: activeTab === tab.id ? 700 : 500,
              }}
            >
              <div style={{ fontSize: 18 }}>{tab.icon}</div>
              <div style={{ fontSize: 11, marginTop: 4 }}>{tab.label}</div>
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: 16 }}>
        {activeTab === "overview" && (
          <>
            <Card title="Hồ sơ" message={<><div style={{ fontWeight: 700, color: "#111827" }}>{studentName}</div><div style={{ color: "#6B7280", marginTop: 4 }}>{studentClass}</div><div style={{ marginTop: 8, color: "#15803D", fontSize: 13 }}>Dữ liệu đồng bộ từ API</div></>} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
              {quickStats.map((stat) => (
                <div key={stat.label} style={{ backgroundColor: "white", borderRadius: 20, padding: 16, boxShadow: "0 2px 16px rgba(0,0,0,0.08)" }}>
                  <div style={{ fontSize: 12, color: "#9CA3AF" }}>{stat.label}</div>
                  <div style={{ marginTop: 8, fontSize: 22, fontWeight: 800, color: stat.accent }}>{stat.value}</div>
                </div>
              ))}
            </div>
            <Card title="Sổ liên lạc" message={studentLoaded ? "Bạn có thể xem chuyên cần, điểm số và thông báo từ các tab bên trên." : "Đang chờ dữ liệu từ API."} />
          </>
        )}

        {activeTab === "attendance" && (
          <>
            <Card title="Chuyên cần" message={<><div style={{ fontWeight: 700, color: "#111827" }}>Chưa có dữ liệu chuyên cần</div><div style={{ color: "#6B7280", marginTop: 4 }}>Khi backend bổ sung endpoint, lịch sử chuyên cần sẽ hiển thị ở đây.</div></>} />
            <Card title="Nhận xét" message="Con vẫn đang được theo dõi đồng bộ theo lớp." />
          </>
        )}

        {activeTab === "grades" && (
          <>
            <Card title="Điểm số" message={<><div style={{ fontWeight: 700, color: "#111827" }}>Chưa có bảng điểm</div><div style={{ color: "#6B7280", marginTop: 4 }}>Giao diện đã sẵn sàng để nối endpoint điểm số sau.</div></>} />
            <Card title="Xếp loại" message="—" />
          </>
        )}

        {activeTab === "messages" && (
          <>
            <Card title="Thông báo" message={<><div style={{ fontWeight: 700, color: "#111827" }}>Chưa có thông báo mới</div><div style={{ color: "#6B7280", marginTop: 4 }}>Sẽ hiển thị nhắc lễ, nghỉ học và cập nhật lớp khi có dữ liệu.</div></>} />
            <Card title="Ghi chú" message="Bạn có thể quay lại các tab khác để xem hồ sơ, chuyên cần và điểm số." />
          </>
        )}
      </div>
    </div>
  );
}
