import { useState, useEffect, useRef } from "react";
import PinScreen from "./PinScreen";
import ScannerScreen from "./ScannerScreen";
import GradeScreen from "./GradeScreen";
import ParentDashboard from "./ParentDashboard";
import AdminDashboard from "./AdminDashboard";
import LeaderDashboard from "./LeaderDashboard";
import TeacherDashboard from "./TeacherDashboard";
import StudentDashboard from "./StudentDashboard";

const PRIMARY = "#B22222";

type Screen = "scanner" | "grades" | "parent";
type Role = "admin" | "leader" | "teacher" | "student" | null;

const NAV_ITEMS: { id: Screen; label: string }[] = [
  { id: "grades", label: "Bảng điểm" },
  { id: "scanner", label: "Quét mã" },
  { id: "parent", label: "Phụ huynh" },
];

// Tab order for slide direction
const SCREEN_ORDER: Screen[] = ["grades", "scanner", "parent"];

function HomeIcon({ active }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={active ? PRIMARY : "#9CA3AF"} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" />
      <path d="M9 21V12h6v9" />
    </svg>
  );
}
function ScannerIcon({ active }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={active ? PRIMARY : "#9CA3AF"} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h2v2h-2zM18 14h3M14 18h2M18 18h3v3M14 21h2" />
    </svg>
  );
}
function ParentIcon({ active }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={active ? PRIMARY : "#9CA3AF"} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87" />
      <path d="M16 3.13a4 4 0 010 7.75" />
    </svg>
  );
}

const ICONS = { grades: HomeIcon, scanner: ScannerIcon, parent: ParentIcon };
const LABELS = { grades: "Bảng điểm", scanner: "Quét mã", parent: "Phụ huynh" };

export default function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [pinVisible, setPinVisible] = useState(true);
  const [screen, setScreen] = useState<Screen>("scanner");
  const [prevScreen, setPrevScreen] = useState<Screen | null>(null);
  const [direction, setDirection] = useState<"left" | "right">("right");
  const [transitioning, setTransitioning] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() => window.innerWidth >= 900);
  const [userRole, setUserRole] = useState<Role>(null);
  const animRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handler = () => setIsDesktop(window.innerWidth >= 900);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  function navigate(next: Screen) {
    if (next === screen || transitioning) return;
    const curIdx = SCREEN_ORDER.indexOf(screen);
    const nextIdx = SCREEN_ORDER.indexOf(next);
    setDirection(nextIdx > curIdx ? "left" : "right");
    setPrevScreen(screen);
    setScreen(next);
    setTransitioning(true);
    if (animRef.current) clearTimeout(animRef.current);
    animRef.current = setTimeout(() => {
      setPrevScreen(null);
      setTransitioning(false);
    }, 320);
  }

  function handlePinSuccess() {
    setAuthenticated(true);
    setTimeout(() => setPinVisible(false), 50);
    // Simulate role selection - normally would come from backend
    const roles: Role[] = ["admin", "leader", "teacher", "student"];
    const randomRole = roles[Math.floor(Math.random() * roles.length)];
    setUserRole(randomRole);
  }

  if (isDesktop && authenticated) {
    if (userRole === "admin") return <AdminDashboard />;
    if (userRole === "leader") return <LeaderDashboard />;
    if (userRole === "teacher") return <TeacherDashboard />;
    if (userRole === "student") return <StudentDashboard />;
    return <AdminDashboard />; // Default
  }

  // PIN gate — slides up and fades out on success
  if (pinVisible) {
    return (
      <div style={{ position: "absolute", inset: 0, transition: "opacity 0.4s ease, transform 0.4s ease",
        opacity: authenticated ? 0 : 1,
        transform: authenticated ? "translateY(-20px)" : "translateY(0)",
        pointerEvents: authenticated ? "none" : "auto",
      }}>
        <PinScreen onSuccess={handlePinSuccess} />
      </div>
    );
  }

  const screenNode = (s: Screen) => {
    if (s === "scanner") return <ScannerScreen />;
    if (s === "grades") return <GradeScreen onBack={() => navigate("scanner")} />;
    if (s === "parent") return <ParentDashboard />;
  };

  const enterFrom = direction === "left" ? "translateX(48px)" : "translateX(-48px)";
  const exitTo   = direction === "left" ? "translateX(-48px)" : "translateX(48px)";

  return (
    <div style={{
      position: "absolute", inset: 0, display: "flex", flexDirection: "column",
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      backgroundColor: "#F7FAFC", maxWidth: 430, margin: "0 auto",
      overflow: "hidden",
    }}>
      {/* Screen area */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>

        {/* Exiting screen */}
        {prevScreen && (
          <div key={`prev-${prevScreen}`} style={{
            position: "absolute", inset: 0,
            animation: `screenExit 0.32s ease forwards`,
            "--exit-to": exitTo,
          } as React.CSSProperties}>
            {screenNode(prevScreen)}
          </div>
        )}

        {/* Entering screen */}
        <div key={`curr-${screen}`} style={{
          position: "absolute", inset: 0,
          animation: transitioning ? `screenEnter 0.32s ease forwards` : "none",
          "--enter-from": enterFrom,
        } as React.CSSProperties}>
          {screenNode(screen)}
        </div>
      </div>

      {/* Bottom nav — always present */}
      <div style={{
        flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-around",
        backgroundColor: "white", borderTop: "1px solid #E5E7EB",
        boxShadow: "0 -2px 12px rgba(0,0,0,0.06)",
        paddingTop: 8, paddingBottom: "max(env(safe-area-inset-bottom, 0px) + 8px, 12px)",
        paddingLeft: 8, paddingRight: 8,
      }}>
        {NAV_ITEMS.map(({ id }) => {
          const active = screen === id;
          const Icon = ICONS[id];
          return (
            <button
              key={id}
              onClick={() => navigate(id)}
              style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                minWidth: 72, background: "none", border: "none", cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
                transition: "transform 0.1s",
              }}
              onPointerDown={(e) => (e.currentTarget.style.transform = "scale(0.9)")}
              onPointerUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
              onPointerLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
            >
              <div style={{
                padding: "6px 16px", borderRadius: 20,
                backgroundColor: active ? "#FEF2F2" : "transparent",
                transition: "background 0.2s",
              }}>
                <Icon active={active} />
              </div>
              <span style={{
                fontSize: 11, fontWeight: active ? 700 : 500,
                color: active ? PRIMARY : "#9CA3AF",
                transition: "color 0.2s",
              }}>
                {LABELS[id]}
              </span>
            </button>
          );
        })}
      </div>

      <style>{`
        @keyframes screenEnter {
          from { opacity: 0; transform: var(--enter-from); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes screenExit {
          from { opacity: 1; transform: translateX(0); }
          to   { opacity: 0; transform: var(--exit-to); }
        }
      `}</style>
    </div>
  );
}
