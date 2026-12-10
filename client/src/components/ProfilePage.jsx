// client/src/components/ProfilePage.jsx
// User profile — account info, safety score, and logout

import React from "react";
import { useAuth } from "../context/AuthContext";

const ProfilePage = () => {
  const { user, logout } = useAuth();

  // Safety score based on profile completeness
  const safetyScore = Math.min(
    100,
    (user?.emergencyContacts?.length || 0) * 20 + (user?.phone ? 20 : 0)
  );

  const infoItems = [
    { label: "Full Name", value: user?.name, icon: "👤" },
    { label: "Email Address", value: user?.email, icon: "📧" },
    { label: "Phone Number", value: user?.phone, icon: "📱" },
    {
      label: "Emergency Contacts",
      value: `${user?.emergencyContacts?.length || 0} / 5 configured`,
      icon: "👥",
    },
    {
      label: "Account Created",
      value: user?.createdAt
        ? new Date(user.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })
        : "—",
      icon: "📅",
    },
  ];

  const quickActions = [
    { label: "Alert History", icon: "📋", desc: "View past SOS alerts" },
    { label: "Share App", icon: "📤", desc: "Share SafeGuard with friends" },
    { label: "Privacy Info", icon: "🔒", desc: "Your data is encrypted" },
    { label: "Help & FAQ", icon: "❓", desc: "Get support" },
  ];

  return (
    <div className="space-y-4">
      {/* Profile Header */}
      <div className="glass-card p-6 text-center">
        <div className="relative inline-block mb-4">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-indigo-500 p-[3px]">
            <div className="w-full h-full rounded-full bg-dark-900 flex items-center justify-center text-3xl font-black text-white">
              {user?.name?.charAt(0)?.toUpperCase() || "?"}
            </div>
          </div>
          {/* Online indicator */}
          <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-green-500 border-[3px] border-dark-900 flex items-center justify-center text-xs">
            ✓
          </div>
        </div>
        <h2 className="text-xl font-bold text-white">{user?.name}</h2>
        <p className="text-gray-400 text-sm mt-0.5">{user?.email}</p>

        {/* Safety Score */}
        <div className="mt-5 pt-5 border-t border-white/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Safety Score
            </span>
            <span
              className={`text-sm font-bold ${
                safetyScore >= 80
                  ? "text-green-400"
                  : safetyScore >= 40
                  ? "text-yellow-400"
                  : "text-red-400"
              }`}
            >
              {safetyScore}%
            </span>
          </div>
          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${
                safetyScore >= 80
                  ? "bg-gradient-to-r from-green-500 to-emerald-400"
                  : safetyScore >= 40
                  ? "bg-gradient-to-r from-yellow-500 to-orange-400"
                  : "bg-gradient-to-r from-red-500 to-rose-400"
              }`}
              style={{ width: `${safetyScore}%` }}
            />
          </div>
          <p className="text-[10px] text-gray-500 mt-2">
            {safetyScore < 80
              ? "Add more emergency contacts to improve your safety score."
              : "Great! Your safety profile is fully configured."}
          </p>
        </div>
      </div>

      {/* Account Info */}
      <div className="glass-card p-5">
        <h3 className="font-bold text-white text-sm mb-4 flex items-center gap-2">
          📋 Account Information
        </h3>
        <div className="space-y-3">
          {infoItems.map((item, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5"
            >
              <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center text-base flex-shrink-0">
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">
                  {item.label}
                </p>
                <p className="text-sm text-white font-medium truncate">
                  {item.value || "—"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="glass-card p-5">
        <h3 className="font-bold text-white text-sm mb-4 flex items-center gap-2">
          ⚡ Quick Actions
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {quickActions.map((action, i) => (
            <button
              key={i}
              className="p-3 rounded-xl bg-white/[0.03] border border-white/5 text-left hover:bg-white/[0.06] transition-all group"
            >
              <span className="text-lg group-hover:scale-110 inline-block transition-transform">
                {action.icon}
              </span>
              <p className="text-xs font-semibold text-white mt-1">
                {action.label}
              </p>
              <p className="text-[10px] text-gray-500">{action.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* App Info */}
      <div className="glass-card p-5">
        <h3 className="font-bold text-white text-sm mb-3 flex items-center gap-2">
          ℹ️ About SafeGuard
        </h3>
        <div className="space-y-2 text-xs text-gray-400">
          <div className="flex justify-between">
            <span>Version</span>
            <span className="text-white font-medium">2.1.0</span>
          </div>
          <div className="flex justify-between">
            <span>Stack</span>
            <span className="text-white font-medium">React + PostgreSQL</span>
          </div>
          <div className="flex justify-between">
            <span>License</span>
            <span className="text-white font-medium">Open Source</span>
          </div>
        </div>
      </div>

      {/* Logout */}
      <button
        id="logout-btn"
        onClick={logout}
        className="w-full py-3 rounded-xl border border-red-500/20 text-red-400 text-sm font-semibold hover:bg-red-500/10 transition-colors"
      >
        🚪 Sign Out
      </button>

      <div className="h-4" />
    </div>
  );
};

export default ProfilePage;
