// server/controllers/contactController.js
// Handles CRUD operations for emergency contacts
// Contacts are stored as embedded documents inside the User model

const User = require("../models/User");

// ── @route  GET /api/contacts ────────────────────────────────
// ── @access Private ──────────────────────────────────────────
// Returns all emergency contacts for the logged-in user
const getContacts = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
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
    const user = await User.findById(req.user.id);

    if (user.emergencyContacts.length >= 5) {
      return res.status(400).json({
        success: false,
        message: "Maximum 5 emergency contacts allowed",
      });
    }

    user.emergencyContacts.push({ name, phone, relationship: relationship || "other" });
    await user.save();

    res.status(201).json({
      success: true,
      contacts: user.emergencyContacts,
      message: "Contact added successfully",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ── @route  DELETE /api/contacts/:id ────────────────────────
// ── @access Private ──────────────────────────────────────────
// Removes a specific emergency contact by its MongoDB subdocument ID
const deleteContact = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    const contact = user.emergencyContacts.id(req.params.id);
    if (!contact) {
      return res
        .status(404)
        .json({ success: false, message: "Contact not found" });
    }

    user.emergencyContacts.pull(req.params.id);
    await user.save();

    res.json({
      success: true,
      contacts: user.emergencyContacts,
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
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { emergencyContacts: req.body.contacts },
      { new: true, runValidators: true }
    );
    res.json({ success: true, contacts: user.emergencyContacts });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { getContacts, addContact, deleteContact, updateAllContacts };
