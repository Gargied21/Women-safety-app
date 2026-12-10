// server/routes/sosRoutes.js
// SOS alert and tracking routes

const express = require("express");
const router = express.Router();
const {
  triggerSOS,
  getTrackingData,
  updateTrackingLocation,
  cancelSOS,
  getAlertHistory,
} = require("../controllers/sosController");
const { protect } = require("../middleware/authMiddleware");

// POST   /api/sos/trigger      — Trigger SOS (sends SMS + creates tracking token)
router.post("/trigger", protect, triggerSOS);

// DELETE /api/sos/cancel       — Cancel SOS / mark user as safe
router.delete("/cancel", protect, cancelSOS);

// GET    /api/sos/history      — Get SOS alert history for current user
router.get("/history", protect, getAlertHistory);

// PUT    /api/sos/track/:token/location — Update a tracked user's location
router.put("/track/:token/location", protect, updateTrackingLocation);

// GET    /api/sos/track/:token — Public tracking link for emergency contacts
router.get("/track/:token", getTrackingData);

module.exports = router;
