import { useState, useEffect, useRef } from "react";

const PRIMARY = "#B22222";

function CrossIcon() {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Ornate Catholic cross with subtle serif terminals */}
      <rect x="19" y="6" width="6" height="32" rx="1.5" fill={PRIMARY} opacity="0.15" />
      <rect x="10" y="15" width="24" height="6" rx="1.5" fill={PRIMARY} opacity="0.15" />
      <rect x="20" y="7" width="4" height="30" rx="1" fill={PRIMARY} />
      <rect x="11" y="16" width="22" height="4" rx="1" fill={PRIMARY} />
      {/* Crossbar terminals */}
      <rect x="10" y="15.5" width="3" height="3" rx="0.5" fill={PRIMARY} opacity="0.5" />
      <rect x="31" y="15.5" width="3" height="3" rx="0.5" fill={PRIMARY} opacity="0.5" />
      <rect x="20.5" y="6" width="3" height="3" rx="0.5" fill={PRIMARY} opacity="0.5" />
    </svg>
  );
}

function BackspaceIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 4H8l-7 8 7 8h13a2 2 0 002-2V6a2 2 0 00-2-2z" />
      <line x1="18" y1="9" x2="12" y2="15" />
      <line x1="12" y1="9" x2="18" y2="15" />
    </svg>
  );
}

const PIN_LENGTH = 4;

interface PinScreenProps {
  onSuccess: () => void;
}

export default function PinScreen({ onSuccess }: PinScreenProps) {
  const [pin, setPin] = useState<number[]>([]);
  const [shake, setShake] = useState(false);
  const [flash, setFlash] = useState<"idle" | "success" | "error">("idle");
  const pressedRef = useRef<number | null>(null);
  const [pressed, setPressed] = useState<string | null>(null);

  const CORRECT_PIN = [1, 2, 3, 4];

  function handleKey(digit: number) {
    if (pin.length >= PIN_LENGTH || flash !== "idle") return;
    const next = [...pin, digit];
    setPin(next);
    if (next.length === PIN_LENGTH) {
      const correct = next.every((d, i) => d === CORRECT_PIN[i]);
      if (correct) {
        setFlash("success");
        setTimeout(() => onSuccess(), 700);
      } else {
        setFlash("error");
        setShake(true);
        setTimeout(() => {
          setPin([]);
          setFlash("idle");
          setShake(false);
        }, 700);
      }
    }
  }

  function handleDelete() {
    if (flash !== "idle") return;
    setPin((p) => p.slice(0, -1));
  }

  function handlePressIn(key: string) {
    if (pressedRef.current !== null) clearTimeout(pressedRef.current);
    setPressed(key);
  }

  function handlePressOut() {
    pressedRef.current = window.setTimeout(() => setPressed(null), 120);
  }

  const dotColor =
    flash === "success" ? "#16A34A" : flash === "error" ? PRIMARY : PRIMARY;

  const KEYS: (number | null | "del")[] = [
    1, 2, 3,
    4, 5, 6,
    7, 8, 9,
    null, 0, "del",
  ];

  return (
    <div
      className="relative flex flex-col"
      style={{
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        backgroundColor: "#F7FAFC",
        height: "100%",
        maxWidth: "430px",
        margin: "0 auto",
        userSelect: "none",
      }}
    >
      {/* Top area */}
      <div className="flex flex-col items-center justify-end flex-none" style={{ paddingTop: "env(safe-area-inset-top, 48px)", height: "34%" }}>
        {/* Logo */}
        <div
          className="flex items-center justify-center rounded-3xl mb-6"
          style={{
            width: 72,
            height: 72,
            backgroundColor: "white",
            boxShadow: "0 2px 12px rgba(178,34,34,0.10), 0 1px 3px rgba(0,0,0,0.06)",
          }}
        >
          <CrossIcon />
        </div>

        {/* Welcome text */}
        <h1
          className="text-center font-semibold"
          style={{ fontSize: 18, color: "#1F2937", letterSpacing: "-0.01em" }}
        >
          Xin chào, Nguyễn Văn A
        </h1>
        <p
          className="text-center mt-2 px-8"
          style={{ fontSize: 14, color: "#6B7280", lineHeight: 1.5 }}
        >
          Vui lòng nhập mã PIN để điểm danh lớp{" "}
          <span style={{ color: "#374151", fontWeight: 500 }}>Chiên Con 1</span>
        </p>
      </div>

      {/* PIN dots */}
      <div className="flex items-center justify-center gap-5 flex-none" style={{ marginTop: 32 }}>
        {Array.from({ length: PIN_LENGTH }).map((_, i) => {
          const filled = i < pin.length;
          return (
            <div
              key={i}
              className="rounded-full transition-all duration-150"
              style={{
                width: 16,
                height: 16,
                backgroundColor: filled ? dotColor : "transparent",
                border: `2px solid ${
                  flash === "error"
                    ? PRIMARY
                    : flash === "success"
                    ? "#16A34A"
                    : filled
                    ? dotColor
                    : "#D1D5DB"
                }`,
                transform: filled ? "scale(1.15)" : "scale(1)",
                boxShadow: filled ? `0 0 0 3px ${dotColor}18` : "none",
              }}
            />
          );
        })}
      </div>

      {/* Error / success micro-copy */}
      <div
        className="text-center mt-3 flex-none transition-all duration-200"
        style={{
          height: 18,
          opacity: flash !== "idle" ? 1 : 0,
        }}
      >
        {flash === "error" && (
          <span style={{ fontSize: 13, color: PRIMARY, fontWeight: 500 }}>
            Mã PIN không đúng. Vui lòng thử lại.
          </span>
        )}
        {flash === "success" && (
          <span style={{ fontSize: 13, color: "#16A34A", fontWeight: 500 }}>
            Xác nhận thành công!
          </span>
        )}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Keypad */}
      <div
        className="flex-none px-6"
        style={{
          paddingBottom: "max(env(safe-area-inset-bottom, 16px), 24px)",
          animation: shake ? "shake 0.35s ease" : "none",
        }}
      >
        <div
          className="grid"
          style={{
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "10px 12px",
          }}
        >
          {KEYS.map((key, idx) => {
            if (key === null) {
              return <div key={idx} />;
            }

            const keyStr = String(key);
            const isPressed = pressed === `${idx}`;

            if (key === "del") {
              return (
                <button
                  key={idx}
                  onPointerDown={() => { handlePressIn(`${idx}`); handleDelete(); }}
                  onPointerUp={handlePressOut}
                  onPointerLeave={handlePressOut}
                  className="flex items-center justify-center rounded-full transition-all duration-100"
                  style={{
                    height: 72,
                    backgroundColor: isPressed ? "#E5E7EB" : "white",
                    boxShadow: isPressed
                      ? "none"
                      : "0 2px 4px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.04)",
                    transform: isPressed ? "scale(0.93)" : "scale(1)",
                  }}
                  aria-label="Delete"
                >
                  <BackspaceIcon />
                </button>
              );
            }

            return (
              <button
                key={idx}
                onPointerDown={() => { handlePressIn(`${idx}`); handleKey(key as number); }}
                onPointerUp={handlePressOut}
                onPointerLeave={handlePressOut}
                className="flex items-center justify-center rounded-full transition-all duration-100"
                style={{
                  height: 72,
                  backgroundColor: isPressed ? "#F3F4F6" : "white",
                  boxShadow: isPressed
                    ? "none"
                    : "0 2px 4px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.04)",
                  transform: isPressed ? "scale(0.93)" : "scale(1)",
                }}
                aria-label={keyStr}
              >
                <span
                  style={{
                    fontSize: 26,
                    fontWeight: 400,
                    color: "#1F2937",
                    letterSpacing: "-0.01em",
                    lineHeight: 1,
                  }}
                >
                  {keyStr}
                </span>
              </button>
            );
          })}
        </div>

        {/* Footer link */}
        <div className="flex justify-center mt-5">
          <button
            className="transition-opacity active:opacity-50"
            style={{ fontSize: 13, color: "#9CA3AF", fontWeight: 500 }}
          >
            Quên mã PIN?
          </button>
        </div>
      </div>

      {/* Shake keyframe */}
      <style>{`
        @keyframes shake {
          0%   { transform: translateX(0); }
          15%  { transform: translateX(-8px); }
          30%  { transform: translateX(8px); }
          45%  { transform: translateX(-6px); }
          60%  { transform: translateX(6px); }
          75%  { transform: translateX(-3px); }
          90%  { transform: translateX(3px); }
          100% { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
