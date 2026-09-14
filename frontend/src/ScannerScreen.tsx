import { useState, useEffect, useRef, useCallback } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

const PRIMARY = "#B22222";

function OfflineIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

const CLASSES = ["Chiên Con 1", "Chiên Con 2", "Thiếu Nhi 3", "Nghĩa Sĩ A", "Hiệp Sĩ B"];

export default function ScannerScreen() {
  const [selectedClass, setSelectedClass] = useState(0);
  const [showClassPicker, setShowClassPicker] = useState(false);
  const [toast, setToast] = useState(true);
  const [scanLinePos, setScanLinePos] = useState(0);
  const [cameraStatus, setCameraStatus] = useState<"idle" | "requesting" | "ready" | "error">("idle");
  const [cameraMessage, setCameraMessage] = useState("Đưa mã QR vào vùng quét để điểm danh tự động");
  const readerId = useRef(`scanner-reader-${Date.now()}`);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  const stopScanner = useCallback(() => {
    if (scannerRef.current) {
      scannerRef.current.clear().catch(() => undefined);
      scannerRef.current = null;
    }
  }, []);

  const startScanner = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus("error");
      setCameraMessage("Thiết bị này không hỗ trợ camera. Vui lòng dùng điện thoại hoặc máy tính có webcam.");
      return;
    }

    setCameraStatus("requesting");
    setCameraMessage("Đang cấp quyền truy cập camera...");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      stream.getTracks().forEach((track) => track.stop());

      stopScanner();

      const scanner = new Html5QrcodeScanner(
        readerId.current,
        {
          fps: 10,
          qrbox: { width: 220, height: 220 },
          disableFlip: false,
          aspectRatio: 1,
          showTorchButtonIfSupported: true,
          rememberLastUsedCamera: true,
        },
        false,
      );

      scannerRef.current = scanner;
      scanner.render(
        (decodedText) => {
          setCameraStatus("ready");
          setCameraMessage(`Đã quét: ${decodedText}`);
          setToast(true);
        },
        () => {
          // ignore per-frame scan errors; keep the live scanner active
        },
      );

      setCameraStatus("ready");
      setCameraMessage("Đưa mã QR vào vùng quét để điểm danh tự động");
    } catch (error) {
      console.error("Camera permission failed", error);
      setCameraStatus("error");
      setCameraMessage("Không thể mở camera. Vui lòng cấp quyền truy cập camera và thử lại.");
    }
  }, [stopScanner]);

  useEffect(() => {
    void startScanner();
    return () => {
      stopScanner();
    };
  }, [startScanner, stopScanner]);

  useEffect(() => {
    let dir = 1;
    let pos = 0;
    const interval = setInterval(() => {
      pos += dir * 1.2;
      if (pos >= 100) { pos = 100; dir = -1; }
      if (pos <= 0) { pos = 0; dir = 1; }
      setScanLinePos(pos);
    }, 16);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(false), 4000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const handleRetryCamera = () => {
    void startScanner();
  };

  return (
    <div className="relative flex flex-col" style={{ height: "100%", backgroundColor: "#F7FAFC" }}>
      {/* Header */}
      <div style={{ backgroundColor: PRIMARY }} className="flex items-center justify-between px-5 pt-12 pb-4 flex-shrink-0">
        <div className="w-8" />
        <h1 className="text-white text-xl font-semibold tracking-tight">Điểm Danh QR</h1>
        <button className="p-1" aria-label="Offline status"><OfflineIcon /></button>
      </div>

      {/* Class Info Bar */}
      <div className="px-4 py-3 flex-shrink-0">
        <div className="flex items-center justify-between rounded-2xl px-4 py-3"
          style={{ backgroundColor: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}>
          <div>
            <p className="text-xs font-medium" style={{ color: "#9CA3AF" }}>Lớp đang điểm danh</p>
            <p className="text-base font-semibold mt-0.5" style={{ color: "#1F2937" }}>{CLASSES[selectedClass]}</p>
          </div>
          <button onClick={() => setShowClassPicker(true)}
            className="flex items-center gap-1 rounded-xl px-3 py-1.5 text-sm font-medium transition-all active:scale-95"
            style={{ backgroundColor: "#FEF2F2", color: PRIMARY }}>
            Đổi lớp <ChevronRightIcon />
          </button>
        </div>
      </div>

      {/* Scanner Area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 min-h-0">
        <div className="relative rounded-3xl overflow-hidden"
          style={{
            width: "min(55vw, 240px)", height: "min(55vw, 240px)",
            background: "linear-gradient(145deg, #111827, #1F2937)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.25)",
          }}>
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
          }} />

          <div id={readerId.current} style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }} />

          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="relative" style={{ width: "60%", height: "60%" }}>
              <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-white rounded-tl-md" />
              <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-white rounded-tr-md" />
              <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-white rounded-bl-md" />
              <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-white rounded-br-md" />
              <div className="absolute left-0 right-0 h-0.5 rounded-full"
                style={{
                  top: `${scanLinePos}%`,
                  background: `linear-gradient(90deg, transparent, ${PRIMARY}, transparent)`,
                  boxShadow: `0 0 6px 1px ${PRIMARY}88`,
                }} />
            </div>
          </div>

          <div className="absolute bottom-3 left-0 right-0 flex justify-center">
            <span className="text-xs text-white/50 font-medium tracking-widest uppercase">Camera</span>
          </div>
        </div>

        <button
          className="mt-5 flex items-center gap-2 text-sm font-medium transition-all active:scale-95"
          style={{ color: PRIMARY }}
          onClick={handleRetryCamera}
          disabled={cameraStatus === "requesting"}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <line x1="8" y1="21" x2="16" y2="21" />
            <line x1="12" y1="17" x2="12" y2="21" />
          </svg>
          {cameraStatus === "requesting" ? "Đang mở camera..." : cameraStatus === "error" ? "Cấp quyền lại" : "Mở camera / Lỗi camera?"}
        </button>

        <p className="mt-2 text-xs text-center" style={{ color: "#9CA3AF" }}>{cameraMessage}</p>
      </div>

      {/* Toast */}
      <div className="absolute left-4 right-4 flex items-center gap-3 rounded-2xl px-4 py-3"
        style={{
          bottom: toast ? "12px" : "-80px",
          opacity: toast ? 1 : 0,
          pointerEvents: toast ? "auto" : "none",
          backgroundColor: "#16A34A",
          boxShadow: "0 4px 20px rgba(22,163,74,0.35)",
          transition: "bottom 0.4s cubic-bezier(0.34,1.56,0.64,1), opacity 0.3s ease",
        }}>
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
          <CheckIcon />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-semibold">Nguyễn Văn A — Thành công</p>
          <p className="text-white/70 text-xs mt-0.5">Đã ghi nhận lúc 09:14 SA</p>
        </div>
        <button onClick={() => setToast(false)} className="text-white/60 text-lg leading-none hover:text-white">×</button>
      </div>

      {/* Class Picker */}
      {showClassPicker && (
        <div className="absolute inset-0 flex flex-col justify-end"
          style={{ backgroundColor: "rgba(0,0,0,0.4)", zIndex: 50 }}
          onClick={() => setShowClassPicker(false)}>
          <div className="rounded-t-3xl p-5" style={{ backgroundColor: "white" }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold" style={{ color: "#1F2937" }}>Chọn lớp</h2>
              <button onClick={() => setShowClassPicker(false)} className="text-sm font-medium" style={{ color: PRIMARY }}>Xong</button>
            </div>
            <div className="flex flex-col gap-2">
              {CLASSES.map((cls, i) => (
                <button key={i} onClick={() => { setSelectedClass(i); setShowClassPicker(false); }}
                  className="flex items-center justify-between rounded-xl px-4 py-3 text-left"
                  style={{
                    backgroundColor: selectedClass === i ? "#FEF2F2" : "#F9FAFB",
                    border: selectedClass === i ? `1.5px solid ${PRIMARY}` : "1.5px solid transparent",
                  }}>
                  <span className="text-sm font-medium" style={{ color: selectedClass === i ? PRIMARY : "#374151" }}>{cls}</span>
                  {selectedClass === i && (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={PRIMARY} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
            <div className="h-4" />
          </div>
        </div>
      )}
    </div>
  );
}
