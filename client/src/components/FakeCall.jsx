// client/src/components/FakeCall.jsx
// Safety feature: schedule a convincing fake incoming call to escape unsafe situations

import React, { useState, useEffect, useRef } from "react";

const FAKE_CALLERS = [
  { name: "Mom",             avatar: "👩" },
  { name: "Dad",             avatar: "👨" },
  { name: "Priya (Sister)",  avatar: "👩‍🦱" },
  { name: "Rahul (Friend)",  avatar: "👦" },
  { name: "Dr. Sharma",      avatar: "👨‍⚕️" },
];

const FakeCall = () => {
  const [mode, setMode] = useState("setup"); // setup | ringing | ongoing
  const [delay, setDelay] = useState(10);
  const [caller, setCaller] = useState(FAKE_CALLERS[0]);
  const [elapsed, setElapsed] = useState(0);
  const [countdown, setCountdown] = useState(null);
  const countdownRef = useRef(null);
  const callTimerRef = useRef(null);

  // Cleanup on unmount
  useEffect(
    () => () => {
      clearInterval(countdownRef.current);
      clearInterval(callTimerRef.current);
    },
    []
  );

  const scheduleFakeCall = () => {
    setCountdown(delay);
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownRef.current);
          setMode("ringing");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const answerCall = () => {
    setMode("ongoing");
    setElapsed(0);
    callTimerRef.current = setInterval(
      () => setElapsed((e) => e + 1),
      1000
    );
  };

  const endCall = () => {
    clearInterval(callTimerRef.current);
    setMode("setup");
    setElapsed(0);
    setCountdown(null);
  };

  const cancelSetup = () => {
    clearInterval(countdownRef.current);
    setMode("setup");
    setCountdown(null);
  };

  const fmt = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  // ── RINGING screen ────────────────────────────────────────
  if (mode === "ringing") {
    return (
      <div className="fixed inset-0 bg-dark-950 z-50 flex flex-col items-center justify-between py-16 text-white">
        <div className="flex flex-col items-center gap-4 animate-bounce">
          <div className="text-8xl">{caller.avatar}</div>
          <h2 className="text-3xl font-bold">{caller.name}</h2>
          <p className="text-gray-500 text-lg">Incoming Call...</p>
        </div>
        {/* Pulse rings */}
        <div className="relative flex items-center justify-center">
          <span className="absolute w-32 h-32 rounded-full border-2 border-green-400/30 animate-ping" />
          <span className="absolute w-24 h-24 rounded-full border-2 border-green-400/50 animate-ping" style={{ animationDelay: "0.2s" }} />
        </div>
        {/* Answer / Decline */}
        <div className="flex gap-16">
          <button onClick={endCall} className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center text-3xl shadow-glow-red">
              📵
            </div>
            <span className="text-sm text-gray-500">Decline</span>
          </button>
          <button onClick={answerCall} className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center text-3xl shadow-lg animate-bounce">
              📞
            </div>
            <span className="text-sm text-gray-500">Answer</span>
          </button>
        </div>
      </div>
    );
  }

  // ── ONGOING call screen ───────────────────────────────────
  if (mode === "ongoing") {
    return (
      <div className="fixed inset-0 bg-dark-950 z-50 flex flex-col items-center justify-between py-16 text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="text-7xl">{caller.avatar}</div>
          <h2 className="text-2xl font-bold">{caller.name}</h2>
          <p className="text-green-400 font-mono text-lg">{fmt(elapsed)}</p>
        </div>
        {/* Audio waveform animation */}
        <div className="flex items-center gap-[3px] h-12">
          {[...Array(24)].map((_, i) => (
            <div
              key={i}
              className="w-1 bg-green-400 rounded-full animate-wave"
              style={{
                height: `${20 + Math.random() * 80}%`,
                animationDelay: `${i * 0.05}s`,
                animationDuration: `${0.5 + Math.random() * 0.5}s`,
              }}
            />
          ))}
        </div>
        <button onClick={endCall} className="flex flex-col items-center gap-2">
          <div className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center text-3xl shadow-glow-red">
            📵
          </div>
          <span className="text-sm text-gray-500">End Call</span>
        </button>
      </div>
    );
  }

  // ── SETUP screen ──────────────────────────────────────────
  return (
    <div className="glass-card p-5">
      <h3 className="font-bold text-white text-lg mb-1 flex items-center gap-2">
        📞 Fake Call
      </h3>
      <p className="text-xs text-gray-500 mb-4">
        Schedule a fake call to create an excuse to leave an uncomfortable situation.
      </p>

      {/* Caller selection */}
      <div className="mb-4">
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          Caller
        </label>
        <div className="flex flex-wrap gap-2 mt-2">
          {FAKE_CALLERS.map((c) => (
            <button
              key={c.name}
              onClick={() => setCaller(c)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                caller.name === c.name
                  ? "bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-glow-purple"
                  : "bg-white/5 text-gray-400 hover:bg-white/10 border border-white/5"
              }`}
            >
              {c.avatar} {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Delay slider */}
      <div className="mb-4">
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          Call in: <span className="text-purple-400">{delay}s</span>
        </label>
        <input
          type="range"
          min="5"
          max="60"
          step="5"
          value={delay}
          onChange={(e) => setDelay(Number(e.target.value))}
          className="w-full mt-2"
        />
      </div>

      {/* Countdown display */}
      {countdown !== null && (
        <div className="text-center mb-4 text-2xl font-mono font-bold text-purple-400 animate-pulse">
          📲 Calling in {countdown}s...
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-3">
        {countdown === null ? (
          <button
            id="schedule-fake-call-btn"
            onClick={scheduleFakeCall}
            className="flex-1 btn-gradient py-3 text-sm"
          >
            📞 Schedule Fake Call
          </button>
        ) : (
          <button onClick={cancelSetup} className="flex-1 btn-glass py-3 text-sm">
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};

export default FakeCall;
