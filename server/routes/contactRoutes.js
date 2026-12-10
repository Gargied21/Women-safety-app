// server/routes/contactRoutes.js
// Emergency contacts CRUD routes

const express = require("express");
const router = express.Router();
const {
  getContacts,
  addContact,
  deleteContact,
  updateAllContacts,
} = require("../controllers/contactController");
const { protect } = require("../middleware/authMiddleware");

// All contact routes require authentication
router.use(protect);

// GET    /api/contacts         — List all emergency contacts
router.get("/", getContacts);

// POST   /api/contacts         — Add a new emergency contact
router.post("/", addContact);

// DELETE /api/contacts/:id     — Remove a contact by ID
router.delete("/:id", deleteContact);

// PUT    /api/contacts         — Bulk update/replace all contacts
router.put("/", updateAllContacts);

module.exports = router;
