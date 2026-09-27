import { useEffect, useState } from "react";
import AdminDashboard from "./AdminDashboard";
import LeaderDashboard from "./LeaderDashboard";
import TeacherDashboard from "./TeacherDashboard";
import StudentDashboard from "./StudentDashboard";
import ParentDashboard from "./ParentDashboard";
import LoginScreen from "./LoginScreen";
import ChangePasswordScreen from "./ChangePasswordScreen";
import { getCurrentUser, logout, type CurrentUser } from "./api/tnttApi";
import "./visual-refinements.css";

export default function App() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    getCurrentUser()
      .then((currentUser) => mounted && setUser(currentUser))
      .catch(() => mounted && setUser(null))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, []);

  async function handleLogout() {
    try { await logout(); } finally { setUser(null); }
  }

  const path = window.location.pathname.replace(/\/+$/, "") || "/";

  if (loading) {
    return <div style={{ minHeight: "100%", display: "grid", placeItems: "center", background: "#F9FAFB", color: "#6B7280", fontFamily: "'Inter', sans-serif" }}>Đang kiểm tra phiên đăng nhập…</div>;
  }

  if (!user) return <LoginScreen onAuthenticated={setUser} />;
  if (user.mustChangePassword) return <ChangePasswordScreen user={user} onChanged={setUser} onLogout={handleLogout} />;
  const isSuperAdmin = user.roles.includes("SUPER_ADMIN");
  const isExecutive = user.roles.includes("EXECUTIVE");
  const isTeacher = user.roles.includes("TEACHER");
  const isStudent = user.roles.includes("STUDENT");
  const isGuardian = user.roles.includes("GUARDIAN");

  // Direct paths make each role surface independently testable. Super Admin
  // may preview every surface; ordinary accounts remain limited by role.
  if (path === "/admin" && isSuperAdmin) return <AdminDashboard currentUser={user} onLogout={handleLogout} />;
  if (path === "/glv" && (isSuperAdmin || isTeacher)) return <TeacherDashboard onLogout={handleLogout} />;
  if (path === "/bdh" && (isSuperAdmin || isExecutive)) return <AdminDashboard currentUser={user} onLogout={handleLogout} />;
  if (path === "/tn" && (isSuperAdmin || isStudent)) return <StudentDashboard onLogout={handleLogout} />;
  if (path === "/ph" && (isSuperAdmin || isGuardian)) return <ParentDashboard onLogout={handleLogout} />;

  if (isSuperAdmin) return <AdminDashboard currentUser={user} onLogout={handleLogout} />;
  if (isExecutive) return <AdminDashboard currentUser={user} onLogout={handleLogout} />;
  if (isTeacher) return <TeacherDashboard onLogout={handleLogout} />;
  if (isStudent) return <StudentDashboard onLogout={handleLogout} />;
  if (isGuardian) return <ParentDashboard onLogout={handleLogout} />;

  return (
    <div style={{ minHeight: "100%", display: "grid", placeItems: "center", fontFamily: "'Inter', sans-serif" }}>
      <div style={{ textAlign: "center" }}><h1>Chưa được cấp quyền</h1><p>Tài khoản này chưa có vai trò sử dụng hệ thống.</p><button onClick={handleLogout}>Đăng xuất</button></div>
    </div>
  );
}

function AccessMessage({ onLogout }: { onLogout: () => void }) {
  return (
    <div style={{ minHeight: "100%", display: "grid", placeItems: "center", padding: 24, fontFamily: "'Be Vietnam Pro', sans-serif", background: "#F4F6F5" }}>
      <div style={{ width: "min(440px, 100%)", padding: 28, borderRadius: 16, background: "white", border: "1px solid #E2E8E4", textAlign: "center" }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>Không thể mở trang này</h1>
        <p style={{ margin: "10px 0 20px", color: "#65716B", lineHeight: 1.6 }}>Đường dẫn không tồn tại hoặc tài khoản hiện tại không có quyền truy cập.</p>
        <a href="/" style={{ display: "inline-block", padding: "10px 14px", borderRadius: 10, background: "#A21F32", color: "white", textDecoration: "none", fontWeight: 650 }}>Về trang của tôi</a>
        <button onClick={onLogout} style={{ marginLeft: 8, padding: "10px 14px", borderRadius: 10, border: "1px solid #D9E0DC", background: "white", cursor: "pointer" }}>Đăng xuất</button>
      </div>
    </div>
  );
}
