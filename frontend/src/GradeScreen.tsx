import { useState } from "react";

const PRIMARY = "#B22222";

const CLASSES = ["Chiên Con 1", "Chiên Con 2", "Thiếu Nhi 3", "Nghĩa Sĩ A"];
const SEMESTERS = ["Học kỳ 1", "Học kỳ 2"];

const STUDENTS = [
  { id: 1, name: "Nguyễn Văn A", christian: "Giuse", initials: "A" },
  { id: 2, name: "Trần Thị B", christian: "Maria", initials: "B" },
  { id: 3, name: "Lê Minh C", christian: "Phêrô", initials: "C" },
  { id: 4, name: "Phạm Thị D", christian: "Anna", initials: "D" },
  { id: 5, name: "Hoàng Văn E", christian: "Phaolô", initials: "E" },
  { id: 6, name: "Vũ Thị F", christian: "Têrêsa", initials: "F" },
  { id: 7, name: "Đặng Minh G", christian: "Micae", initials: "G" },
  { id: 8, name: "Bùi Thị H", christian: "Catarina", initials: "H" },
];

const AVATAR_COLORS = [
  "#7C3AED", "#2563EB", "#059669", "#D97706",
  "#DC2626", "#0891B2", "#7C3AED", "#BE185D",
];

function ChevronDownIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

function SaveIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  );
}

function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className="relative flex-shrink-0 rounded-full transition-all duration-200 focus:outline-none"
      style={{
        width: 44,
        height: 26,
        backgroundColor: on ? "#16A34A" : "#D1D5DB",
      }}
      aria-label={on ? "Có mặt" : "Vắng"}
    >
      <span
        className="absolute top-1 rounded-full bg-white transition-all duration-200"
        style={{
          width: 18,
          height: 18,
          left: on ? 22 : 4,
          boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
        }}
      />
    </button>
  );
}

function ScoreInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span style={{ fontSize: 10, color: "#9CA3AF", fontWeight: 500, whiteSpace: "nowrap" }}>
        {label}
      </span>
      <input
        type="number"
        min="0"
        max="10"
        step="0.5"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-xl text-center font-semibold focus:outline-none transition-all"
        style={{
          width: 46,
          height: 36,
          fontSize: 14,
          color: "#1F2937",
          border: `1.5px solid #E5E7EB`,
          backgroundColor: "white",
        }}
        onFocus={(e) => (e.target.style.borderColor = PRIMARY)}
        onBlur={(e) => (e.target.style.borderColor = "#E5E7EB")}
      />
    </div>
  );
}

type Scores = { oral: string; quiz: string; exam: string };
type Attendance = boolean;

interface GradeScreenProps {
  onBack: () => void;
}

export default function GradeScreen({ onBack }: GradeScreenProps) {
  const [activeClass, setActiveClass] = useState(0);
  const [activeSemester, setActiveSemester] = useState(0);
  const [showClassDrop, setShowClassDrop] = useState(false);
  const [showSemDrop, setShowSemDrop] = useState(false);
  const [tab, setTab] = useState<"list" | "grade">("list");
  const [saved, setSaved] = useState(false);

  const [attendance, setAttendance] = useState<Attendance[]>(
    STUDENTS.map(() => true)
  );
  const [scores, setScores] = useState<Scores[]>(
    STUDENTS.map(() => ({ oral: "", quiz: "", exam: "" }))
  );

  function toggleAttendance(i: number) {
    setAttendance((prev) => prev.map((v, idx) => (idx === i ? !v : v)));
  }

  function setScore(i: number, field: keyof Scores, val: string) {
    setScores((prev) =>
      prev.map((s, idx) => (idx === i ? { ...s, [field]: val } : s))
    );
  }

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const presentCount = attendance.filter(Boolean).length;

  return (
    <div
      className="relative flex flex-col"
      style={{
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        backgroundColor: "#F7FAFC",
        position: "absolute",
        inset: 0,
        overflowX: "hidden",
      }}
    >
      {/* Header */}
      <div
        className="flex-shrink-0 flex items-center gap-3 px-4 pb-4"
        style={{
          backgroundColor: PRIMARY,
          paddingTop: "max(env(safe-area-inset-top, 0px) + 12px, 48px)",
        }}
      >
        <button
          onClick={onBack}
          className="p-1.5 rounded-xl transition-all active:scale-90"
          style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
        >
          <BackIcon />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-white font-semibold text-lg leading-tight truncate">
            Bảng Điểm & Lớp Học
          </h1>
          <p className="text-white/60 text-xs mt-0.5">
            {tab === "list"
              ? `${presentCount}/${STUDENTS.length} có mặt`
              : `${STUDENTS.length} học sinh`}
          </p>
        </div>
      </div>

      {/* Sticky filter bar */}
      <div
        className="flex-shrink-0 flex gap-2 px-4 py-3"
        style={{
          backgroundColor: "white",
          borderBottom: "1px solid #E5E7EB",
          position: "sticky",
          top: 0,
          zIndex: 10,
          boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
        }}
      >
        {/* Class dropdown */}
        <div className="relative flex-1">
          <button
            onClick={() => { setShowClassDrop((v) => !v); setShowSemDrop(false); }}
            className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left transition-all"
            style={{
              backgroundColor: "#F9FAFB",
              border: `1.5px solid ${showClassDrop ? PRIMARY : "#E5E7EB"}`,
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 600, color: "#374151" }}>
              Lớp: {CLASSES[activeClass]}
            </span>
            <ChevronDownIcon />
          </button>
          {showClassDrop && (
            <div
              className="absolute top-full left-0 right-0 mt-1 rounded-xl overflow-hidden"
              style={{ backgroundColor: "white", boxShadow: "0 8px 24px rgba(0,0,0,0.12)", zIndex: 20 }}
            >
              {CLASSES.map((c, i) => (
                <button
                  key={i}
                  onClick={() => { setActiveClass(i); setShowClassDrop(false); }}
                  className="w-full text-left px-3 py-2.5 transition-colors"
                  style={{
                    fontSize: 13,
                    fontWeight: activeClass === i ? 600 : 400,
                    color: activeClass === i ? PRIMARY : "#374151",
                    backgroundColor: activeClass === i ? "#FEF2F2" : "transparent",
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Semester dropdown */}
        <div className="relative" style={{ width: 110 }}>
          <button
            onClick={() => { setShowSemDrop((v) => !v); setShowClassDrop(false); }}
            className="w-full flex items-center justify-between rounded-xl px-3 py-2 transition-all"
            style={{
              backgroundColor: "#F9FAFB",
              border: `1.5px solid ${showSemDrop ? PRIMARY : "#E5E7EB"}`,
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 600, color: "#374151" }}>
              {SEMESTERS[activeSemester]}
            </span>
            <ChevronDownIcon />
          </button>
          {showSemDrop && (
            <div
              className="absolute top-full right-0 mt-1 rounded-xl overflow-hidden"
              style={{ backgroundColor: "white", boxShadow: "0 8px 24px rgba(0,0,0,0.12)", zIndex: 20, minWidth: 110 }}
            >
              {SEMESTERS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => { setActiveSemester(i); setShowSemDrop(false); }}
                  className="w-full text-left px-3 py-2.5 transition-colors"
                  style={{
                    fontSize: 13,
                    fontWeight: activeSemester === i ? 600 : 400,
                    color: activeSemester === i ? PRIMARY : "#374151",
                    backgroundColor: activeSemester === i ? "#FEF2F2" : "transparent",
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Segmented tabs */}
      <div className="flex-shrink-0 px-4 py-3">
        <div
          className="flex rounded-2xl p-1"
          style={{ backgroundColor: "#E5E7EB" }}
        >
          <button
            onClick={() => setTab("list")}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold transition-all"
            style={{
              backgroundColor: tab === "list" ? "white" : "transparent",
              color: tab === "list" ? PRIMARY : "#6B7280",
              boxShadow: tab === "list" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
            }}
          >
            <span style={{ fontSize: 15 }}>☑</span>
            Danh sách lớp
          </button>
          <button
            onClick={() => setTab("grade")}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold transition-all"
            style={{
              backgroundColor: tab === "grade" ? "white" : "transparent",
              color: tab === "grade" ? PRIMARY : "#6B7280",
              boxShadow: tab === "grade" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
            }}
          >
            <span style={{ fontSize: 15 }}>📊</span>
            Nhập điểm
          </button>
        </div>
      </div>

      {/* Student list */}
      <div
        className="flex-1 overflow-y-auto px-4 pb-28"
        style={{ scrollbarWidth: "none" }}
        onClick={() => { setShowClassDrop(false); setShowSemDrop(false); }}
      >
        {/* Grade header row */}
        {tab === "grade" && (
          <div className="flex items-center px-4 mb-2" style={{ paddingRight: 16 }}>
            <div className="flex-1" />
            <div className="flex gap-3">
              {["Điểm Miệng", "Điểm 15p", "Thi"].map((label) => (
                <div key={label} className="text-center" style={{ width: 46 }}>
                  <span style={{ fontSize: 10, color: "#9CA3AF", fontWeight: 600 }}>{label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {STUDENTS.map((student, i) => (
            <div
              key={student.id}
              className="flex items-center gap-3 rounded-2xl px-4 py-3"
              style={{
                backgroundColor: "white",
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              }}
            >
              {/* Avatar */}
              <div
                className="flex-shrink-0 flex items-center justify-center rounded-full"
                style={{
                  width: 42,
                  height: 42,
                  backgroundColor: AVATAR_COLORS[i % AVATAR_COLORS.length],
                }}
              >
                <span style={{ fontSize: 16, fontWeight: 700, color: "white" }}>
                  {student.initials}
                </span>
              </div>

              {/* Name */}
              <div className="flex-1 min-w-0">
                <p
                  className="font-semibold truncate"
                  style={{ fontSize: 14, color: "#1F2937" }}
                >
                  {student.name}
                </p>
                <p style={{ fontSize: 12, color: "#9CA3AF", marginTop: 1 }}>
                  {student.christian}
                </p>
              </div>

              {/* Right side */}
              {tab === "list" ? (
                <div className="flex flex-col items-center gap-1 flex-shrink-0">
                  <Toggle on={attendance[i]} onChange={() => toggleAttendance(i)} />
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      color: attendance[i] ? "#16A34A" : "#9CA3AF",
                    }}
                  >
                    {attendance[i] ? "Có mặt" : "Vắng"}
                  </span>
                </div>
              ) : (
                <div className="flex gap-2 flex-shrink-0">
                  <ScoreInput
                    label="Miệng"
                    value={scores[i].oral}
                    onChange={(v) => setScore(i, "oral", v)}
                  />
                  <ScoreInput
                    label="15p"
                    value={scores[i].quiz}
                    onChange={(v) => setScore(i, "quiz", v)}
                  />
                  <ScoreInput
                    label="Thi"
                    value={scores[i].exam}
                    onChange={(v) => setScore(i, "exam", v)}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* FAB */}
      <div
        className="absolute right-5"
        style={{ bottom: "max(env(safe-area-inset-bottom, 0px) + 24px, 28px)" }}
      >
        <button
          onClick={handleSave}
          className="flex items-center gap-2 rounded-2xl px-5 py-3.5 transition-all active:scale-95"
          style={{
            backgroundColor: saved ? "#16A34A" : PRIMARY,
            boxShadow: `0 4px 20px ${saved ? "rgba(22,163,74,0.4)" : "rgba(178,34,34,0.4)"}`,
          }}
        >
          {saved ? (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span className="text-white font-semibold text-sm">Đã lưu!</span>
            </>
          ) : (
            <>
              <SaveIcon />
              <span className="text-white font-semibold text-sm">Lưu thay đổi</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
