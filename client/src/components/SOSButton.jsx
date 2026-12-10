// client/src/components/SOSButton.jsx
// The main SOS emergency button.
// - Hold for 3 seconds to trigger (prevents accidental taps)
// - Double-click shortcut also works
// - Sends GPS coordinates to backend and starts live tracking
// - Shows confirmation "SOS Sent Successfully"

import React, { useState, useRef, useEffect } from "react";
import api from "../utils/api";
import useGeolocation from "../hooks/useGeolocation";
import useSocket from "../hooks/useSocket";

const HOLD_DURATION = 3000; // 3-second hold to trigger

const SOSButton = () => {
  const [sosState, setSosState] = useState("idle"); // idle | holding | active | cancelled
  const [holdProgress, setHoldProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [trackingToken, setTrackingToken] = useState(null);
  const [demoMode, setDemoMode] = useState(false);

  const holdTimer = useRef(null);
  const progressTimer = useRef(null);
  const broadcastCleanup = useRef(null);
  const lastClickTime = useRef(0);

  const { getLocation, startTracking, stopTracking } = useGeolocation();
  const { startBroadcasting, emitSOSCancelled } = useSocket();

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimeout(holdTimer.current);
      clearInterval(progressTimer.current);
      broadcastCleanup.current?.();
    };
  }, []);

  // ── Hold-to-trigger logic ──────────────────────────────────
  const handlePressStart = (e) => {
    e.preventDefault();
    if (sosState === "active") return;

    // Double-click shortcut (within 400ms)
    const now = Date.now();
    if (now - lastClickTime.current < 400) {
      clearTimeout(holdTimer.current);
      clearInterval(progressTimer.current);
      triggerSOS();
      return;
    }
    lastClickTime.current = now;

    setSosState("holding");
    setHoldProgress(0);
    const start = Date.now();

    progressTimer.current = setInterval(() => {
      const pct = Math.min(((Date.now() - start) / HOLD_DURATION) * 100, 100);
      setHoldProgress(pct);
    }, 50);

    holdTimer.current = setTimeout(() => {
      clearInterval(progressTimer.current);
      triggerSOS();
    }, HOLD_DURATION);
  };

  const handlePressEnd = () => {
    if (sosState === "holding") {
      clearTimeout(holdTimer.current);
      clearInterval(progressTimer.current);
      setSosState("idle");
      setHoldProgress(0);
    }
  };

  // ── Trigger SOS ───────────────────────────────────────────
  const triggerSOS = async () => {
    setSosState("active");
    setMessage("📍 Getting your location...");
    try {
      const coords = await getLocation();
      setMessage("🚨 Sending emergency alerts...");

      const res = await api.post("/api/sos/trigger", {
        latitude: coords.latitude,
        longitude: coords.longitude,
      });

      setTrackingToken(res.data.trackingToken);
      setDemoMode(res.data.demoMode || false);
      setMessage(
        res.data.demoMode
          ? `✅ SOS Sent Successfully! (Demo — ${res.data.message})`
          : `✅ ${res.data.message} Help is on the way.`
      );

      // Start live location tracking via Socket.io
      startTracking();
      broadcastCleanup.current = startBroadcasting(
        res.data.trackingToken,
        getLocation
      );
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to send SOS. Please call 112 immediately.";
      setMessage(`❌ ${msg}`);
      setSosState("idle");
    }
  };

  // ── Cancel SOS ────────────────────────────────────────────
  const cancelSOS = async () => {
    if (!window.confirm("Are you sure you are safe and want to cancel the SOS alert?")) return;
    try {
      await api.delete("/api/sos/cancel");
      emitSOSCancelled(trackingToken);
      stopTracking();
      broadcastCleanup.current?.();
      setSosState("cancelled");
      setTrackingToken(null);
      setMessage("✅ You have been marked as safe. SOS cancelled.");
      setTimeout(() => { setSosState("idle"); setMessage(""); }, 4000);
    } catch {
      setMessage("Could not cancel. Please try again.");
    }
  };

  const isActive = sosState === "active";
  const isHolding = sosState === "holding";
  const circumference = 2 * Math.PI * 82;

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative flex items-center justify-center">

        {/* Pulsing rings when SOS is active */}
        {isActive && (
          <>
            <span className="absolute rounded-full bg-red-500/20" style={{ width: "220px", height: "220px", animation: "pulse-ring 2s ease-out infinite" }} />
            <span className="absolute rounded-full bg-red-500/15" style={{ width: "260px", height: "260px", animation: "pulse-ring 2s ease-out 0.5s infinite" }} />
            <span className="absolute rounded-full bg-red-500/10" style={{ width: "300px", height: "300px", animation: "pulse-ring 2s ease-out 1s infinite" }} />
          </>
        )}

        {/* Circular progress ring while holding */}
        {isHolding && (
          <svg className="absolute" width="180" height="180" style={{ transform: "rotate(-90deg)" }}>
            <circle cx="90" cy="90" r="82" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
            <circle
              cx="90" cy="90" r="82" fill="none"
              stroke="url(#sosGrad)" strokeWidth="5" strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - holdProgress / 100)}
              style={{ transition: "stroke-dashoffset 0.05s linear", filter: "drop-shadow(0 0 8px rgba(239,68,68,0.5))" }}
            />
            <defs>
              <linearGradient id="sosGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f43f5e" />
                <stop offset="100%" stopColor="#ef4444" />
              </linearGradient>
            </defs>
          </svg>
        )}

        {/* Main SOS button */}
        <button
          id="sos-button"
          onMouseDown={handlePressStart}
          onMouseUp={handlePressEnd}
          onTouchStart={handlePressStart}
          onTouchEnd={handlePressEnd}
          onContextMenu={(e) => e.preventDefault()}
          disabled={isActive}
          className={`relative z-10 w-40 h-40 rounded-full font-black text-white text-2xl
            select-none transition-all duration-300 focus:outline-none
            ${isActive
              ? "bg-gradient-to-br from-red-700 to-red-900 scale-95 cursor-not-allowed"
              : isHolding
              ? "bg-gradient-to-br from-red-500 to-red-700 scale-95"
              : "bg-gradient-to-br from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 active:scale-95 cursor-pointer"
            }`}
          style={{
            boxShadow: isActive
              ? "0 0 40px rgba(239,68,68,0.4), 0 0 80px rgba(239,68,68,0.15), inset 0 0 30px rgba(0,0,0,0.3)"
              : isHolding
              ? "0 0 30px rgba(239,68,68,0.3), inset 0 0 20px rgba(0,0,0,0.2)"
              : "0 10px 40px rgba(239,68,68,0.2), inset 0 0 20px rgba(0,0,0,0.15)",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          <span className="flex flex-col items-center gap-1 pointer-events-none">
            <span className="text-4xl">{isActive ? "🚨" : "SOS"}</span>
            <span className="text-xs font-medium opacity-90">
              {isActive ? "ACTIVE" : isHolding ? `${Math.round(holdProgress)}%` : "Hold 3s"}
            </span>
          </span>
        </button>
      </div>

      {/* Status message */}
      {message && (
        <div className={`px-4 py-3 rounded-xl text-sm font-medium text-center max-w-xs
          ${isActive
            ? "bg-red-500/10 text-red-300 border border-red-500/20"
            : "glass-card text-gray-300"}`}>
          {message}
          {demoMode && (
            <p className="text-[10px] text-yellow-400/70 mt-1">
              ⚠️ Demo mode — configure Twilio for real SMS alerts
            </p>
          )}
        </div>
      )}

      {/* Cancel button when SOS is active */}
      {isActive && (
        <button
          id="sos-cancel-btn"
          onClick={cancelSOS}
          className="mt-2 px-6 py-2.5 rounded-full bg-white/10 border border-white/10 text-white text-sm font-semibold hover:bg-white/15 transition-all"
        >
          ✅ I am Safe — Cancel SOS
        </button>
      )}

      {/* Instructions */}
      {!isActive && sosState !== "holding" && (
        <div className="text-center">
          <p className="text-xs text-gray-500 max-w-[220px]">
            Press and hold for 3 seconds to trigger an emergency alert.
          </p>
          <p className="text-[10px] text-gray-600 mt-1">
            Double-click for instant trigger
          </p>
        </div>
      )}
    </div>
  );
};

export default SOSButton;
