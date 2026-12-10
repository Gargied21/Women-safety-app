// client/src/context/AuthContext.jsx
// Global authentication state — user, login, register, logout

import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../utils/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount: restore session from localStorage token
  useEffect(() => {
    const token = localStorage.getItem("safetyToken");
    if (token) {
      api
        .get("/api/auth/me")
        .then((res) => setUser(res.data.user))
        .catch(() => localStorage.removeItem("safetyToken"))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // ── Login ────────────────────────────────────────────────
  const login = async (email, password) => {
    const res = await api.post("/api/auth/login", { email, password });
    localStorage.setItem("safetyToken", res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  // ── Register ─────────────────────────────────────────────
  const register = async (name, email, phone, password) => {
    const res = await api.post("/api/auth/register", {
      name,
      email,
      phone,
      password,
    });
    localStorage.setItem("safetyToken", res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  // ── Logout ───────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem("safetyToken");
    setUser(null);
  };

  // ── Refresh user data (after contact changes etc.) ───────
  const refreshUser = async () => {
    const res = await api.get("/api/auth/me");
    setUser(res.data.user);
    return res.data.user;
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
