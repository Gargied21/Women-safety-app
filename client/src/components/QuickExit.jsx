// client/src/components/QuickExit.jsx
// Safety feature: instantly navigate away from the app to a safe page.
// Triggered by clicking the button OR pressing ESC × 3

import React, { useEffect } from "react";

// Redirects to Wikipedia — looks like innocent browsing
const SAFE_URL = "https://en.wikipedia.org/wiki/Main_Page";

const QuickExit = () => {
  // Listen for triple-ESC keypress to trigger quick exit
  useEffect(() => {
    let escCount = 0;
    let escTimer = null;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        escCount += 1;
        clearTimeout(escTimer);
        escTimer = setTimeout(() => { escCount = 0; }, 1000);
        if (escCount >= 3) triggerExit();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const triggerExit = () => {
    window.location.replace(SAFE_URL);
  };

  return (
    <button
      id="quick-exit-btn"
      onClick={triggerExit}
      className="fixed top-4 right-4 z-50 px-3 py-1.5
        bg-dark-800/80 backdrop-blur-md
        border border-white/10 hover:border-red-500/30
        text-gray-400 hover:text-red-400 text-xs font-semibold rounded-lg
        shadow-glass transition-all duration-300
        opacity-60 hover:opacity-100
        flex items-center gap-1.5 group"
      title="Quick Exit — Press ESC × 3 to instantly leave"
      aria-label="Quick exit to safe page"
    >
      <span className="group-hover:rotate-90 transition-transform duration-300">✕</span>
      <span>Exit</span>
    </button>
  );
};

export default QuickExit;
