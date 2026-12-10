// client/src/components/EmergencyContacts.jsx
// Manage emergency contacts — add, view, delete
// Uses the dedicated /api/contacts endpoints

import React, { useState } from "react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

const RELATIONSHIP_OPTIONS = ["family", "friend", "colleague", "other"];

// Colour map for relationship badges
const REL_BADGE = {
  family:    "bg-pink-500/15 text-pink-400 border-pink-500/20",
  friend:    "bg-blue-500/15 text-blue-400 border-blue-500/20",
  colleague: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
  other:     "bg-gray-500/15 text-gray-400 border-gray-500/20",
};

const REL_GRADIENT = {
  family:    "from-pink-500 to-rose-500",
  friend:    "from-blue-500 to-cyan-500",
  colleague: "from-yellow-500 to-orange-500",
  other:     "from-gray-500 to-slate-500",
};

const EmergencyContacts = () => {
  const { user, refreshUser } = useAuth();
  const contacts = user?.emergencyContacts || [];

  const [isAdding, setIsAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    relationship: "family",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const showSuccess = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(""), 3000);
  };

  // ── Add a new contact ─────────────────────────────────────
  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || !form.phone.trim()) {
      setError("Name and phone number are required");
      return;
    }
    if (!/^\+[1-9]\d{1,14}$/.test(form.phone)) {
      setError("Use international format: +919876543210");
      return;
    }

    setSaving(true);
    try {
      await api.post("/api/contacts", form);
      await refreshUser();
      setForm({ name: "", phone: "", relationship: "family" });
      setIsAdding(false);
      showSuccess("Contact added successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add contact");
    } finally {
      setSaving(false);
    }
  };

  // ── Delete a contact ──────────────────────────────────────
  const handleDelete = async (contactId) => {
    if (!window.confirm("Remove this emergency contact?")) return;
    setDeletingId(contactId);
    try {
      await api.delete(`/api/contacts/${contactId}`);
      await refreshUser();
      showSuccess("Contact removed");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove contact");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="glass-card p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-white text-lg flex items-center gap-2">
          👥 Emergency Contacts
          <span className="text-[10px] bg-white/5 text-gray-400 px-2 py-0.5 rounded-full font-medium border border-white/5">
            {contacts.length}/5
          </span>
        </h3>
        {contacts.length < 5 && !isAdding && (
          <button
            id="add-contact-btn"
            onClick={() => { setIsAdding(true); setError(""); }}
            className="text-sm font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1 transition-colors"
          >
            + Add
          </button>
        )}
      </div>

      {/* Feedback messages */}
      {error && (
        <div className="mb-3 p-3 bg-red-500/10 text-red-400 rounded-xl text-sm border border-red-500/20 animate-fade-in">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-3 p-3 bg-green-500/10 text-green-400 rounded-xl text-sm border border-green-500/20 animate-fade-in">
          ✅ {success}
        </div>
      )}

      {/* Contact list */}
      <div className="space-y-2 mb-4">
        {contacts.length === 0 && !isAdding && (
          <div className="text-center py-8 text-gray-500 text-sm">
            <p className="text-3xl mb-3 opacity-50">👥</p>
            <p className="text-gray-400">No emergency contacts added yet.</p>
            <p className="text-gray-500 text-xs mt-1">
              Add contacts so they receive your SOS alerts.
            </p>
          </div>
        )}

        {contacts.map((contact, i) => (
          <div
            key={contact._id || i}
            className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5 group hover:bg-white/[0.06] transition-all opacity-0 animate-fade-in-up"
            style={{ animationDelay: `${i * 0.08}s`, animationFillMode: "forwards" }}
          >
            <div className="flex items-center gap-3">
              {/* Avatar with initial */}
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${REL_GRADIENT[contact.relationship] || REL_GRADIENT.other} flex items-center justify-center text-sm font-bold text-white`}
              >
                {contact.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-white text-sm">{contact.name}</p>
                <p className="text-gray-500 text-xs font-mono">{contact.phone}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Relationship badge */}
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize border ${REL_BADGE[contact.relationship] || REL_BADGE.other}`}
              >
                {contact.relationship}
              </span>
              {/* Delete button */}
              <button
                onClick={() => handleDelete(contact._id)}
                disabled={deletingId === contact._id}
                className="text-gray-600 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100 text-sm ml-1"
                title="Remove contact"
              >
                {deletingId === contact._id ? "..." : "✕"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add contact form */}
      {isAdding && (
        <form
          onSubmit={handleAdd}
          className="glass-card-dark p-4 space-y-3 animate-fade-in"
        >
          <h4 className="font-semibold text-purple-400 text-sm">
            ➕ New Emergency Contact
          </h4>
          <input
            id="contact-name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Full name"
            className="glass-input"
            autoFocus
          />
          <input
            id="contact-phone"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="+919876543210 (international format)"
            className="glass-input font-mono"
          />
          <select
            id="contact-relationship"
            name="relationship"
            value={form.relationship}
            onChange={handleChange}
            className="glass-select"
          >
            {RELATIONSHIP_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              id="save-contact-btn"
              type="submit"
              disabled={saving}
              className="flex-1 btn-gradient py-2.5 text-sm"
            >
              {saving ? "Saving..." : "Save Contact"}
            </button>
            <button
              type="button"
              onClick={() => { setIsAdding(false); setError(""); }}
              className="btn-glass py-2.5 px-4 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default EmergencyContacts;
