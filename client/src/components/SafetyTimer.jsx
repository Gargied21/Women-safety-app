// client/src/components/SafetyTimer.jsx
// Check-in timer: set a countdown and check in when you're safe.
// If you don't check in before it expires, it alerts you with a sound.

import React, { useState, useRef, useEffect, useCallback } from "react";

const PRESETS = [
  { label: "15 min", value: 15 },
  { label: "30 min", value: 30 },
  { label: "1 hour", value: 60 },
  { label: "2 hours", value: 120 },
  { label: "4 hours", value: 240 },
];

const WARNING_THRESHOLD = 60; // seconds before expiry to show warning

const SafetyTimer = () => {
  const [mode, setMode] = useState("setup"); // setup | running | warning | expired
  const [duration, setDuration] = useState(30);
  const [remaining, setRemaining] = useState(0);
  const [destination, setDestination] = useState("");
  const timerRef = useRef(null);

  const cleanup = useCallback(() => clearInterval(timerRef.current), []);
  useEffect(() => () => cleanup(), [cleanup]);

  // Start the countdown timer
  const startTimer = () => {
    const totalSeconds = duration * 60;
    setRemaining(totalSeconds);
    setMode("running");

    timerRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setMode("expired");
          // Play beep alert sound
          try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.value = 880;
            gain.gain.value = 0.3;
            osc.start();
            setTimeout(() => { osc.stop(); ctx.close(); }, 1000);
          } catch (e) { /* browser may block without user interaction */ }
          return 0;
        }
        if (prev <= WARNING_THRESHOLD + 1 && prev > WARNING_THRESHOLD) {
          setMode("warning");
        }
        return prev - 1;
      });
    }, 1000);
  };

  const checkIn = () => { cleanup(); setMode("setup"); setRemaining(0); };
  const extendTimer = (mins) => { setRemaining((prev) => prev + mins * 60); setMode("running"); };

  // Format seconds → MM:SS or H:MM:SS
  const formatTime = (totalSec) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const totalSeconds = duration * 60;
  const progress = totalSeconds > 0 ? ((totalSeconds - remaining) / totalSeconds) * 100 : 0;
  const circumference = 2 * Math.PI * 72;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="glass-card p-5">
      <h3 className="font-bold text-white text-lg mb-1 flex items-center gap-2">
        ⏰ Safety Check-in Timer
      </h3>
      <p className="text-xs text-gray-500 mb-5">
        Set a timer. Check in when safe. Alerts you if time runs out.
      </p>

      {/* SETUP mode */}
      {mode === "setup" && (
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Where are you going?
            </label>
            <input
              type="text"
              placeholder="e.g., Walking home, Meeting at café"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="glass-input mt-2"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Duration
            </label>
            <div className="flex gap-2 mt-2 flex-wrap">
              {PRESETS.map((p) => (
                <button
                  key={p.value}
                  onClick={() => setDuration(p.value)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    duration === p.value
                      ? "bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-lg"
                      : "bg-white/5 text-gray-400 hover:bg-white/10 border border-white/5"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <button
            id="start-safety-timer-btn"
            onClick={startTimer}
            className="w-full btn-gradient py-3 text-sm"
          >
            🛡️ Start Safety Timer
          </button>
        </div>
      )}

      {/* RUNNING / WARNING mode */}
      {(mode === "running" || mode === "warning") && (
        <div className="flex flex-col items-center gap-5">
          {destination && (
            <p className="text-xs text-gray-400">📍 {destination}</p>
          )}

          {/* Circular countdown ring */}
          <div className="relative w-44 h-44">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
              <circle cx="80" cy="80" r="72" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
              <circle
                cx="80" cy="80" r="72" fill="none"
                stroke={mode === "warning" ? "#ef4444" : "url(#timerGrad)"}
                strokeWidth="6" strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: "stroke-dashoffset 1s linear" }}
              />
              <defs>
                <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-3xl font-mono font-bold ${mode === "warning" ? "text-red-400 animate-pulse" : "text-white"}`}>
                {formatTime(remaining)}
              </span>
              <span className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider">remaining</span>
            </div>
          </div>

          {mode === "warning" && (
            <div className="w-full p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-center animate-pulse">
              <p className="text-red-400 text-sm font-bold">⚠️ Check in soon!</p>
              <p className="text-red-400/60 text-xs">Timer expiring in under a minute</p>
            </div>
          )}

          <div className="w-full space-y-2">
            <button onClick={checkIn} className="w-full btn-gradient py-3 text-sm">
              ✅ I'm Safe — Check In
            </button>
            <div className="flex gap-2">
              <button onClick={() => extendTimer(15)} className="flex-1 btn-glass text-xs py-2">
                +15 min
              </button>
              <button onClick={() => extendTimer(30)} className="flex-1 btn-glass text-xs py-2">
                +30 min
              </button>
              <button
                onClick={checkIn}
                className="flex-1 text-xs py-2 text-red-400 border border-red-500/20 rounded-xl hover:bg-red-500/10 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EXPIRED mode */}
      {mode === "expired" && (
        <div className="flex flex-col items-center gap-4 py-4">
          <div className="w-20 h-20 rounded-full bg-red-600/20 flex items-center justify-center text-4xl animate-bounce border-2 border-red-500/30">
            🚨
          </div>
          <div className="text-center">
            <h4 className="text-red-400 font-bold text-lg">Timer Expired!</h4>
            <p className="text-gray-400 text-xs mt-1">
              You didn't check in. Are you safe?
            </p>
          </div>
          <div className="w-full space-y-2">
            <button onClick={checkIn} className="w-full btn-gradient py-3 text-sm">
              ✅ I'm Safe
            </button>
            <a
              href="tel:112"
              className="block w-full btn-danger py-3 text-sm text-center rounded-xl"
            >
              🆘 Call Emergency (112)
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default SafetyTimer;
