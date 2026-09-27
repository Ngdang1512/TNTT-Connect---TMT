import { FormEvent, useState } from "react";
import type { CurrentUser } from "./api/tnttApi";
import { login } from "./api/tnttApi";

const PRIMARY = "#7189E8";

type Props = { onAuthenticated: (user: CurrentUser) => void };

export default function LoginScreen({ onAuthenticated }: Props) {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!userName.trim() || !password || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      onAuthenticated(await login(userName, password));
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Không thể đăng nhập.";
      setError(message || "Tên đăng nhập hoặc mật khẩu không đúng.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-shell" style={{ minHeight: "100%", display: "grid", placeItems: "center", padding: 24, background: "radial-gradient(circle at 18% 12%, rgba(82,102,164,.55), transparent 30%), radial-gradient(circle at 82% 20%, rgba(112,76,154,.42), transparent 32%), linear-gradient(145deg, #07090d, #10151e 60%, #090b11)", fontFamily: "'Inter', sans-serif" }}>
      <section className="login-card" style={{ width: "100%", maxWidth: 420, padding: "34px 32px", border: "1px solid rgba(255,255,255,.78)", borderRadius: 24, background: "rgba(255,253,248,.72)", backdropFilter: "blur(22px) saturate(125%)", boxShadow: "0 28px 70px rgba(32,59,56,.18), inset 0 1px 0 rgba(255,255,255,.9)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, display: "grid", placeItems: "center", background: "#DFEEEA", fontSize: 24 }}>✝️</div>
          <div><h1 style={{ margin: 0, fontSize: 22, color: "#111827" }}>TNTT Connect</h1><p style={{ margin: "4px 0 0", color: "#6B7280", fontSize: 13 }}>Cổng quản trị Trung Mỹ Tây</p></div>
        </div>
        <form onSubmit={handleSubmit}>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 7 }}>Tên đăng nhập</label>
          <input autoFocus autoComplete="username" value={userName} onChange={(e) => setUserName(e.target.value)} disabled={submitting} style={{ width: "100%", boxSizing: "border-box", padding: "12px 14px", border: "1.5px solid #D1D5DB", borderRadius: 12, fontSize: 15, outlineColor: PRIMARY, marginBottom: 18 }} />
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 7 }}>Mật khẩu</label>
          <div style={{ display: "flex", border: "1.5px solid #D1D5DB", borderRadius: 12, overflow: "hidden" }}>
            <input type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={submitting} style={{ flex: 1, minWidth: 0, border: 0, padding: "12px 14px", fontSize: 15, outline: "none" }} />
            <button type="button" onClick={() => setShowPassword((value) => !value)} style={{ border: 0, background: "white", color: PRIMARY, padding: "0 14px", cursor: "pointer", fontWeight: 600 }}>{showPassword ? "Ẩn" : "Hiện"}</button>
          </div>
          {error && <div role="alert" style={{ marginTop: 14, padding: "10px 12px", borderRadius: 10, background: "#FEF2F2", color: "#B91C1C", fontSize: 13 }}>{error}</div>}
          <button type="submit" disabled={submitting || !userName.trim() || !password} style={{ width: "100%", marginTop: 22, padding: "13px 16px", border: 0, borderRadius: 12, background: submitting ? "#9CA3AF" : PRIMARY, color: "white", fontSize: 15, fontWeight: 700, cursor: submitting ? "wait" : "pointer" }}>{submitting ? "Đang đăng nhập…" : "Đăng nhập"}</button>
        </form>
        <p style={{ margin: "22px 0 0", textAlign: "center", color: "#9CA3AF", fontSize: 12 }}>Không chia sẻ tài khoản hoặc mật khẩu cho người khác.</p>
      </section>
    </main>
  );
}
