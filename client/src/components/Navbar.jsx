// client/src/components/Navbar.jsx
// Top navigation bar — logo, user avatar, and safety status indicator

import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user } = useAuth();

  return (
    <nav className="sticky top-0 z-40 backdrop-blur-xl bg-dark-900/70 border-b border-white/5">
      <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-lg shadow-glow-purple transition-all group-hover:shadow-lg">
            🛡️
          </div>
          <div>
            <span className="font-black text-white text-base tracking-tight">
              Safe<span className="gradient-text">Guard</span>
            </span>
          </div>
        </Link>

        {/* Right side: user info */}
        {user && (
          <div className="flex items-center gap-3">
            {/* Live safety status dot */}
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
              </span>
              <span className="text-[10px] font-medium text-green-400 hidden sm:block">
                Safe
              </span>
            </div>

            {/* User avatar */}
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 p-[2px]">
              <div className="w-full h-full rounded-full bg-dark-800 flex items-center justify-center text-xs font-bold text-white">
                {user.name?.charAt(0)?.toUpperCase()}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
