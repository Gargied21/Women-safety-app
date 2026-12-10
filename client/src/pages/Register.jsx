// client/src/pages/Register.jsx
// Registration page — creates a new user account

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    // Validate E.164 phone format
    if (!/^\+[1-9]\d{1,14}$/.test(form.phone)) {
      setError("Phone must be in international format (e.g. +919876543210)");
      return;
    }

    setLoading(true);
    try {
      await register(form.name, form.email, form.phone, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: "name", label: "Full Name", type: "text", placeholder: "Priya Sharma", icon: "👤" },
    { name: "email", label: "Email Address", type: "email", placeholder: "priya@example.com", icon: "📧" },
    { name: "phone", label: "Phone (International)", type: "tel", placeholder: "+919876543210", icon: "📱" },
    { name: "password", label: "Password", type: "password", placeholder: "Min. 8 characters", icon: "🔒" },
    { name: "confirmPassword", label: "Confirm Password", type: "password", placeholder: "Repeat password", icon: "🔒" },
  ];

  return (
    <div className="min-h-screen bg-dark-gradient relative overflow-hidden flex items-center justify-center px-4 py-8">
      {/* Animated orbs */}
      <div className="floating-orbs">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      <div className="w-full max-w-sm relative z-10 animate-fade-in-up">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center text-3xl shadow-glow-purple mb-4">
            🛡️
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Create Account
          </h1>
          <p className="text-gray-400 mt-1 text-sm">Join SafeGuard today — stay safe</p>
        </div>

        <div className="glass-card p-6 sm:p-8">
          {error && (
            <div className="mb-5 p-3 bg-red-500/10 text-red-400 rounded-xl text-sm border border-red-500/20 text-center animate-fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map((f, i) => (
              <div
                key={f.name}
                className="animate-fade-in-up"
                style={{ animationDelay: `${i * 0.05}s`, animationFillMode: "both" }}
              >
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                  {f.icon} {f.label}
                </label>
                <input
                  id={`register-${f.name}`}
                  type={f.type}
                  name={f.name}
                  value={form[f.name]}
                  onChange={handleChange}
                  required
                  placeholder={f.placeholder}
                  className="glass-input"
                />
              </div>
            ))}

            {/* Phone format hint */}
            <p className="text-[10px] text-gray-500 mt-1">
              💡 Use international format: +91 for India, +1 for US
            </p>

            <button
              id="register-submit"
              type="submit"
              disabled={loading}
              className="w-full btn-gradient py-3.5 mt-4 text-sm uppercase tracking-wider animate-fade-in-up"
              style={{ animationDelay: "0.3s", animationFillMode: "both" }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating Account...
                </span>
              ) : (
                "Create Account →"
              )}
            </button>
          </form>

          <div
            className="mt-6 pt-6 border-t border-white/10 text-center animate-fade-in-up"
            style={{ animationDelay: "0.35s", animationFillMode: "both" }}
          >
            <p className="text-sm text-gray-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-purple-400 font-bold hover:text-purple-300 transition-colors"
              >
                Sign in →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
