const PRIMARY = "#B22222";

function ChurchIcon() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
      {/* Cross */}
      <rect x="15.5" y="3" width="5" height="13" rx="1.5" fill={PRIMARY} />
      <rect x="10" y="7" width="16" height="5" rx="1.5" fill={PRIMARY} />
      {/* Building */}
      <path d="M8 16h20v16H8V16z" fill="white" stroke={PRIMARY} strokeWidth="1.5" />
      {/* Arch door */}
      <path d="M14 32v-7a4 4 0 018 0v7" fill="#FEF2F2" stroke={PRIMARY} strokeWidth="1.5" />
      {/* Windows */}
      <rect x="10" y="19" width="4" height="4" rx="1" fill="#FEF2F2" stroke={PRIMARY} strokeWidth="1" />
      <rect x="22" y="19" width="4" height="4" rx="1" fill="#FEF2F2" stroke={PRIMARY} strokeWidth="1" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={PRIMARY} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill={filled ? "#F59E0B" : "none"} stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function gradeLabel(score: number): { label: string; color: string; bg: string } {
  if (score >= 9) return { label: "Xuất sắc", color: "#15803D", bg: "#DCFCE7" };
  if (score >= 8) return { label: "Giỏi", color: "#1D4ED8", bg: "#DBEAFE" };
  if (score >= 6.5) return { label: "Khá", color: "#B45309", bg: "#FEF3C7" };
  return { label: "Trung bình", color: "#6B7280", bg: "#F3F4F6" };
}

function stars(score: number) {
  const filled = score >= 9 ? 5 : score >= 8 ? 4 : score >= 6.5 ? 3 : 2;
  return Array.from({ length: 5 }, (_, i) => i < filled);
}

const GRADES = [
  { subject: "Kiểm tra Miệng", score: 8.5, icon: "🗣️" },
  { subject: "Kiểm tra 15 Phút", score: 9.0, icon: "✏️" },
  { subject: "Thi Học Kỳ 1", score: 8.0, icon: "📋" },
];

const avg = +(GRADES.reduce((s, g) => s + g.score, 0) / GRADES.length).toFixed(1);

export default function ParentDashboard() {
  return (
    <div
      style={{
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        backgroundColor: "#F8FAFC",
        position: "absolute",
        inset: 0,
        maxWidth: "430px",
        margin: "0 auto",
        overflowY: "auto",
        overflowX: "hidden",
        scrollbarWidth: "none",
      }}
    >
      {/* Header banner */}
      <div
        style={{
          background: `linear-gradient(135deg, ${PRIMARY} 0%, #8B1A1A 100%)`,
          paddingTop: "max(env(safe-area-inset-top, 0px) + 20px, 52px)",
          paddingBottom: 24,
          paddingLeft: 20,
          paddingRight: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* Emblem */}
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              backgroundColor: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
              flexShrink: 0,
            }}
          >
            <ChurchIcon />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 11, fontWeight: 500, letterSpacing: "0.04em", textTransform: "uppercase" }}>
              Tra cứu học tập
            </p>
            <h1 style={{ color: "white", fontSize: 16, fontWeight: 700, lineHeight: 1.3, marginTop: 2 }}>
              Xứ đoàn Trung Mỹ Tây
            </h1>
          </div>
        </div>
      </div>

      {/* Cards container */}
      <div style={{ padding: "0 16px 32px", marginTop: -1 }}>

        {/* Student Identity Card */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: 24,
            padding: 20,
            marginTop: 16,
            boxShadow: "0 2px 16px rgba(0,0,0,0.08)",
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          {/* Avatar */}
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #7C3AED, #4F46E5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              boxShadow: "0 4px 12px rgba(124,58,237,0.3)",
            }}
          >
            <span style={{ fontSize: 28, fontWeight: 700, color: "white" }}>B</span>
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, color: "#111827", lineHeight: 1.2 }}>
              Maria Nguyễn Thị B
            </h2>
            <p style={{ fontSize: 13, color: "#6B7280", marginTop: 3 }}>Nghĩa Sĩ 2</p>
            <div style={{ marginTop: 8 }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  backgroundColor: "#DCFCE7",
                  color: "#15803D",
                  fontSize: 12,
                  fontWeight: 600,
                  borderRadius: 20,
                  paddingLeft: 10,
                  paddingRight: 10,
                  paddingTop: 4,
                  paddingBottom: 4,
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    backgroundColor: "#16A34A",
                    display: "inline-block",
                  }}
                />
                Đang theo học
              </span>
            </div>
          </div>
        </div>

        {/* Attendance Card */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: 24,
            padding: 20,
            marginTop: 12,
            boxShadow: "0 2px 16px rgba(0,0,0,0.08)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <CalendarIcon />
            <h3 style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>Chuyên Cần</h3>
            <span style={{ fontSize: 11, color: "#9CA3AF", fontWeight: 500, marginLeft: "auto" }}>
              Năm học 2025–2026
            </span>
          </div>

          {/* Mass attendance */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
              <div>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>Đã đi lễ</span>
                <span style={{ fontSize: 12, color: "#6B7280", marginLeft: 6 }}>14 / 15 buổi</span>
              </div>
              <span style={{ fontSize: 14, fontWeight: 700, color: PRIMARY }}>93%</span>
            </div>
            <div style={{ height: 8, borderRadius: 8, backgroundColor: "#F3F4F6", overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  width: "93%",
                  borderRadius: 8,
                  background: `linear-gradient(90deg, ${PRIMARY}, #E05252)`,
                }}
              />
            </div>
          </div>

          {/* Catechism attendance */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
              <div>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>Đi học giáo lý</span>
                <span style={{ fontSize: 12, color: "#6B7280", marginLeft: 6 }}>15 / 15 buổi</span>
              </div>
              <span style={{ fontSize: 14, fontWeight: 700, color: "#15803D" }}>100%</span>
            </div>
            <div style={{ height: 8, borderRadius: 8, backgroundColor: "#F3F4F6", overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  width: "100%",
                  borderRadius: 8,
                  background: "linear-gradient(90deg, #16A34A, #4ADE80)",
                }}
              />
            </div>
          </div>

          {/* Absence note */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginTop: 14,
              backgroundColor: "#FFF7ED",
              borderRadius: 12,
              padding: "8px 12px",
            }}
          >
            <span style={{ fontSize: 15 }}>📌</span>
            <span style={{ fontSize: 12, color: "#92400E", fontWeight: 500 }}>
              1 buổi lễ vắng có phép — 12/01/2026
            </span>
          </div>
        </div>

        {/* Grades Card */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: 24,
            padding: 20,
            marginTop: 12,
            boxShadow: "0 2px 16px rgba(0,0,0,0.08)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 17 }}>📊</span>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>Bảng Điểm Học Kỳ 1</h3>
          </div>
          <p style={{ fontSize: 12, color: "#9CA3AF", marginBottom: 16 }}>Năm học 2025–2026</p>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {GRADES.map((g) => {
              const { label, color, bg } = gradeLabel(g.score);
              const starFill = stars(g.score);
              return (
                <div
                  key={g.subject}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    backgroundColor: "#F9FAFB",
                    borderRadius: 14,
                    padding: "10px 14px",
                  }}
                >
                  <span style={{ fontSize: 20, flexShrink: 0 }}>{g.icon}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>{g.subject}</p>
                    <div style={{ display: "flex", gap: 2, marginTop: 3 }}>
                      {starFill.map((f, i) => <StarIcon key={i} filled={f} />)}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>
                    <span style={{ fontSize: 20, fontWeight: 800, color: "#111827", lineHeight: 1 }}>
                      {g.score.toFixed(1)}
                    </span>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        color,
                        backgroundColor: bg,
                        borderRadius: 20,
                        paddingLeft: 7,
                        paddingRight: 7,
                        paddingTop: 2,
                        paddingBottom: 2,
                      }}
                    >
                      {label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Average */}
          <div
            style={{
              marginTop: 14,
              borderTop: "1px solid #F3F4F6",
              paddingTop: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span style={{ fontSize: 14, fontWeight: 700, color: "#374151" }}>Điểm trung bình</span>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  color: PRIMARY,
                }}
              >
                {avg}
              </span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: gradeLabel(avg).color,
                  backgroundColor: gradeLabel(avg).bg,
                  borderRadius: 20,
                  paddingLeft: 8,
                  paddingRight: 8,
                  paddingTop: 3,
                  paddingBottom: 3,
                }}
              >
                {gradeLabel(avg).label}
              </span>
            </div>
          </div>
        </div>

        {/* Footer notice */}
        <div style={{ marginTop: 20, paddingLeft: 4, paddingRight: 4 }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
            <span style={{ fontSize: 18 }}>✝️</span>
          </div>
          <p
            style={{
              fontSize: 11,
              color: "#9CA3AF",
              textAlign: "center",
              lineHeight: 1.6,
            }}
          >
            Dữ liệu được cập nhật tự động từ hệ thống Xứ đoàn.{"\n"}
            Mọi thắc mắc xin liên hệ Giáo lý viên phụ trách.
          </p>
        </div>

        <div style={{ height: "max(env(safe-area-inset-bottom, 0px), 8px)" }} />
      </div>
    </div>
  );
}
