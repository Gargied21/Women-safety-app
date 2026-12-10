// client/src/components/VoiceRecorder.jsx
// Records audio evidence discreetly using the browser MediaRecorder API.
// Recordings are saved locally (in memory) and can be downloaded.

import React, { useState, useRef, useEffect } from "react";

const VoiceRecorder = () => {
  const [mode, setMode] = useState("idle"); // idle | recording | done
  const [elapsed, setElapsed] = useState(0);
  const [audioURL, setAudioURL] = useState(null);
  const [error, setError] = useState("");
  const [recordings, setRecordings] = useState([]);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const streamRef = useRef(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const startRecording = async () => {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Try webm first, fallback to default
      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "";
      const mr = new MediaRecorder(stream, mimeType ? { mimeType } : {});
      mediaRecorderRef.current = mr;
      chunksRef.current = [];

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setAudioURL(url);
        setRecordings((prev) => [
          { url, time: new Date().toLocaleTimeString(), duration: elapsed },
          ...prev.slice(0, 4),
        ]);
        setMode("done");
        stream.getTracks().forEach((t) => t.stop());
      };

      mr.start(1000);
      setMode("recording");
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    } catch (err) {
      setError("Microphone access denied. Please allow microphone permissions.");
    }
  };

  const stopRecording = () => {
    clearInterval(timerRef.current);
    mediaRecorderRef.current?.stop();
  };

  const downloadRec = (rec) => {
    const a = document.createElement("a");
    a.href = rec.url;
    a.download = `evidence-${Date.now()}.webm`;
    a.click();
  };

  const resetRec = () => {
    setMode("idle");
    setElapsed(0);
    setAudioURL(null);
  };

  const fmt = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="glass-card p-5">
      <h3 className="font-bold text-white text-lg mb-1 flex items-center gap-2">
        🎙️ Voice Recorder
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 font-medium border border-red-500/20">
          Evidence
        </span>
      </h3>
      <p className="text-xs text-gray-500 mb-4">
        Record audio evidence discreetly. Recordings are saved locally on your device.
      </p>

      {error && (
        <div className="mb-4 p-3 bg-red-500/10 text-red-400 rounded-xl text-sm border border-red-500/20">
          {error}
        </div>
      )}

      <div className="flex flex-col items-center gap-5 py-4">
        {/* Record button */}
        <div className="relative">
          {mode === "recording" && (
            <>
              <span className="absolute inset-[-12px] rounded-full border-2 border-red-500/30 animate-ping" />
              <span className="absolute inset-[-6px] rounded-full border border-red-500/20 animate-pulse" />
            </>
          )}
          <button
            id="voice-record-btn"
            onClick={mode === "recording" ? stopRecording : startRecording}
            className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center text-3xl transition-all duration-300 ${mode === "recording"
                ? "bg-red-600 shadow-glow-red scale-105"
                : "bg-white/10 hover:bg-white/15 border border-white/10"
              }`}
          >
            {mode === "recording" ? "⏹" : "🎙️"}
          </button>
        </div>

        {/* Timer and waveform while recording */}
        {mode === "recording" && (
          <div className="text-center">
            <p className="text-2xl font-mono font-bold text-red-400">{fmt(elapsed)}</p>
            <p className="text-xs text-red-400/60 mt-1">Recording...</p>
            <div className="flex items-center gap-[3px] h-10 justify-center mt-3">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="w-[3px] bg-gradient-to-t from-red-500 to-rose-400 rounded-full animate-wave"
                  style={{
                    height: `${20 + Math.random() * 80}%`,
                    animationDelay: `${i * 0.05}s`,
                    animationDuration: `${0.6 + Math.random() * 0.6}s`,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Playback and download after recording */}
        {mode === "done" && audioURL && (
          <div className="w-full space-y-3">
            <audio src={audioURL} controls className="w-full opacity-80" />
            <div className="flex gap-2">
              <button
                onClick={() => downloadRec({ url: audioURL })}
                className="flex-1 btn-gradient text-sm py-2.5 text-center"
              >
                💾 Download Evidence
              </button>
              <button
                onClick={resetRec}
                className="btn-glass text-sm py-2.5 px-4"
              >
                New
              </button>
            </div>
          </div>
        )}

        {mode === "idle" && (
          <p className="text-gray-400 text-xs text-center max-w-[240px]">
            Tap the microphone to start recording. Store audio evidence safely.
          </p>
        )}
      </div>

      {/* Recent recordings list */}
      {recordings.length > 0 && (
        <div className="mt-4 pt-4 border-t border-white/5">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Recent Recordings
          </h4>
          <div className="space-y-2">
            {recordings.map((r, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/5"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-sm">
                    🎙️
                  </div>
                  <div>
                    <p className="text-xs font-medium text-white">Rec at {r.time}</p>
                    <p className="text-[10px] text-gray-500">{fmt(r.duration)}</p>
                  </div>
                </div>
                <button
                  onClick={() => downloadRec(r)}
                  className="text-xs text-purple-400 font-semibold hover:text-purple-300"
                >
                  💾
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceRecorder;
