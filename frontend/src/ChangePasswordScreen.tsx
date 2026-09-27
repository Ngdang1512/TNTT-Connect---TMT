import { FormEvent, useState } from "react";
import { changePassword, type CurrentUser } from "./api/tnttApi";

type Props = { user: CurrentUser; onChanged: (user: CurrentUser) => void; onLogout: () => void };

export default function ChangePasswordScreen({ user, onChanged, onLogout }: Props) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault(); setError("");
    if (newPassword.length < 12) return setError("Mật khẩu mới phải có ít nhất 12 ký tự.");
    if (newPassword !== confirm) return setError("Hai lần nhập mật khẩu mới chưa trùng nhau.");
    setBusy(true);
    try { onChanged(await changePassword(currentPassword, newPassword)); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Không thể đổi mật khẩu."); }
    finally { setBusy(false); }
  }

  return <main style={{ minHeight: "100%", display: "grid", placeItems: "center", padding: 24, background: "#F3F4F6", fontFamily: "'Inter', sans-serif" }}>
    <section style={{ width: "100%", maxWidth: 430, background: "white", borderRadius: 20, padding: 32, boxShadow: "0 16px 50px rgba(0,0,0,.12)" }}>
      <div style={{ fontSize: 28 }}>🔐</div><h1 style={{ marginBottom: 6 }}>Đổi mật khẩu tạm</h1>
      <p style={{ color: "#6B7280", fontSize: 14 }}>Xin chào {user.displayName}. Bạn cần tạo mật khẩu riêng trước khi sử dụng hệ thống.</p>
      <form onSubmit={submit} style={{ display: "grid", gap: 14, marginTop: 24 }}>
        <input required type="password" autoComplete="current-password" placeholder="Mật khẩu tạm" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} style={{ padding: 12, borderRadius: 10, border: "1px solid #D1D5DB" }} />
        <input required type="password" autoComplete="new-password" placeholder="Mật khẩu mới (ít nhất 12 ký tự)" value={newPassword} onChange={e => setNewPassword(e.target.value)} style={{ padding: 12, borderRadius: 10, border: "1px solid #D1D5DB" }} />
        <input required type="password" autoComplete="new-password" placeholder="Nhập lại mật khẩu mới" value={confirm} onChange={e => setConfirm(e.target.value)} style={{ padding: 12, borderRadius: 10, border: "1px solid #D1D5DB" }} />
        {error && <div role="alert" style={{ padding: 10, borderRadius: 9, background: "#FEE2E2", color: "#B91C1C", fontSize: 13 }}>{error}</div>}
        <button disabled={busy} style={{ padding: 12, border: 0, borderRadius: 10, background: "#B22222", color: "white", fontWeight: 700 }}>{busy ? "Đang lưu…" : "Đổi mật khẩu và tiếp tục"}</button>
      </form>
      <button onClick={onLogout} style={{ width: "100%", marginTop: 12, border: 0, background: "transparent", color: "#6B7280", cursor: "pointer" }}>Đăng xuất</button>
    </section>
  </main>;
}
