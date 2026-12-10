// client/src/pages/Dashboard.jsx
// Main dashboard — tabbed layout for all safety features

import React, { useState } from "react";
import SOSButton from "../components/SOSButton";
import SafetyTimer from "../components/SafetyTimer";
import EmergencyContacts from "../components/EmergencyContacts";
import SafetyTips from "../components/SafetyTips";
import SafePlacesMap from "../components/SafePlacesMap";
import FakeCall from "../components/FakeCall";
import VoiceRecorder from "../components/VoiceRecorder";
import ProfilePage from "../components/ProfilePage";
import QuickExit from "../components/QuickExit";
import { useAuth } from "../context/AuthContext";

const TABS = [
  { id: "home",     label: "Home",     icon: "🏠" },
  { id: "contacts", label: "Contacts", icon: "👥" },
  { id: "map",      label: "Map",      icon: "🗺️" },
  { id: "tools",    label: "Tools",    icon: "🛠️" },
  { id: "profile",  label: "Profile",  icon: "👤" },
];

const Dashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("home");

  return (
    <div className="max-w-lg mx-auto px-4 pb-24 pt-4">
      {/* Greeting */}
      {activeTab === "home" && (
        <div className="mb-6 animate-fade-in">
          <h2 className="text-2xl font-black text-white">
            Hi, {user?.name?.split(" ")[0]} 👋
          </h2>
          <p className="text-gray-400 text-sm mt-0.5">You are protected. Stay safe.</p>
        </div>
      )}

      {/* ── HOME TAB ── */}
      {activeTab === "home" && (
        <div className="space-y-6 animate-fade-in">
          {/* SOS Button — hero section */}
          <div className="glass-card p-8 flex flex-col items-center">
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-6 font-semibold">
              Emergency SOS
            </p>
            <SOSButton />
          </div>

          {/* Quick exit */}
          <QuickExit />

          {/* Safety timer */}
          <SafetyTimer />

          {/* Fake call */}
          <FakeCall />

          {/* Voice recorder */}
          <VoiceRecorder />
        </div>
      )}

      {/* ── CONTACTS TAB ── */}
      {activeTab === "contacts" && (
        <div className="animate-fade-in">
          <div className="mb-4">
            <h2 className="text-xl font-black text-white">Emergency Contacts</h2>
            <p className="text-gray-400 text-xs mt-0.5">
              Up to 5 people to notify during an SOS
            </p>
          </div>
          <EmergencyContacts />
        </div>
      )}

      {/* ── MAP TAB ── */}
      {activeTab === "map" && (
        <div className="animate-fade-in">
          <div className="mb-4">
            <h2 className="text-xl font-black text-white">Safe Places Near You</h2>
            <p className="text-gray-400 text-xs mt-0.5">
              Police stations, hospitals, and safe havens
            </p>
          </div>
          <SafePlacesMap />
        </div>
      )}

      {/* ── TOOLS TAB ── */}
      {activeTab === "tools" && (
        <div className="animate-fade-in">
          <div className="mb-4">
            <h2 className="text-xl font-black text-white">Safety Tips</h2>
            <p className="text-gray-400 text-xs mt-0.5">
              Learn how to stay safe in different situations
            </p>
          </div>
          <SafetyTips />
        </div>
      )}

      {/* ── PROFILE TAB ── */}
      {activeTab === "profile" && (
        <div className="animate-fade-in">
          <ProfilePage />
        </div>
      )}

      {/* ── Bottom Navigation ── */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 backdrop-blur-xl bg-dark-900/90 border-t border-white/5">
        <div className="max-w-lg mx-auto flex">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 flex flex-col items-center gap-0.5 transition-all ${
                activeTab === tab.id
                  ? "text-purple-400"
                  : "text-gray-600 hover:text-gray-400"
              }`}
            >
              <span className="text-lg">{tab.icon}</span>
              <span className="text-[9px] font-semibold uppercase tracking-wider">
                {tab.label}
              </span>
              {activeTab === tab.id && (
                <span className="absolute bottom-0 h-0.5 w-10 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full" />
              )}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default Dashboard;
