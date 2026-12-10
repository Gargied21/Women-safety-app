// server/controllers/contactController.js
// Handles CRUD operations for emergency contacts
// Contacts are stored in PostgreSQL and associated with their owner

const User = require("../models/User");

// ── @route  GET /api/contacts ────────────────────────────────
// ── @access Private ──────────────────────────────────────────
// Returns all emergency contacts for the logged-in user
const getContacts = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User no longer exists" });
    }
    res.json({ success: true, contacts: user.emergencyContacts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route  POST /api/contacts ───────────────────────────────
// ── @access Private ──────────────────────────────────────────
// Adds a new emergency contact (max 5 per user)
const addContact = async (req, res) => {
  const { name, phone, relationship } = req.body;

  if (!name || !phone) {
    return res
      .status(400)
      .json({ success: false, message: "Name and phone are required" });
  }

  try {
    const contacts = await User.addContact(req.user.id, {
      name,
      phone,
      relationship: relationship || "other",
    });

    res.status(201).json({
      success: true,
      contacts,
      message: "Contact added successfully",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ── @route  DELETE /api/contacts/:id ────────────────────────
// ── @access Private ──────────────────────────────────────────
// Removes a specific emergency contact by its PostgreSQL ID
const deleteContact = async (req, res) => {
  try {
    const contacts = await User.deleteContact(req.user.id, req.params.id);
    if (!contacts) {
      return res
        .status(404)
        .json({ success: false, message: "Contact not found" });
    }

    res.json({
      success: true,
      contacts,
      message: "Contact removed",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route  PUT /api/contacts ────────────────────────────────
// ── @access Private ──────────────────────────────────────────
// Bulk-replaces all contacts (used by frontend after any change)
const updateAllContacts = async (req, res) => {
  try {
    const contacts = await User.replaceContacts(req.user.id, req.body.contacts);
    res.json({ success: true, contacts });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { getContacts, addContact, deleteContact, updateAllContacts };
