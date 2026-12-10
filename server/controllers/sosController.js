// server/controllers/sosController.js
// Handles SOS trigger, live tracking, and safe cancellation

const crypto = require("crypto");
const User = require("../models/User");

// Try to load Twilio — falls back to demo mode if credentials are not set
let twilioClient = null;
try {
  if (
    process.env.TWILIO_ACCOUNT_SID &&
    !process.env.TWILIO_ACCOUNT_SID.startsWith("AC" + "x") &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_AUTH_TOKEN !== "your_twilio_auth_token"
  ) {
    const twilio = require("twilio");
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    console.log("📱 Twilio SMS enabled");
  } else {
    console.log("⚠️  Twilio not configured — running in DEMO mode (no real SMS)");
  }
} catch (e) {
  console.log("⚠️  Twilio load failed — running in DEMO mode");
}

// ── @route  POST /api/sos/trigger ───────────────────────────
// ── @access Private ──────────────────────────────────────────
// Sends SMS alerts to all emergency contacts with live location link
const triggerSOS = async (req, res) => {
  const { latitude, longitude } = req.body;

  if (
    latitude === undefined ||
    longitude === undefined ||
    !Number.isFinite(Number(latitude)) ||
    !Number.isFinite(Number(longitude))
  ) {
    return res
      .status(400)
      .json({ success: false, message: "Coordinates are required" });
  }

  try {
    const existingUser = await User.findById(req.user.id);

    if (!existingUser) {
      return res
        .status(404)
        .json({ success: false, message: "User no longer exists" });
    }
    if (
      !existingUser.emergencyContacts ||
      existingUser.emergencyContacts.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "No emergency contacts found. Please add at least one contact first.",
      });
    }

    // Generate unique tracking token valid for 2 hours
    const trackingToken = crypto.randomBytes(32).toString("hex");
    const googleMapsLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
    const clientUrl =
      process.env.CLIENT_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL &&
        `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
      (process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`) ||
      process.env.RENDER_EXTERNAL_URL ||
      "http://localhost:3000";
    const liveTrackingLink = `${clientUrl}/track/${trackingToken}`;
    const timestamp = new Date().toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
    });

    const user = await User.saveSOS(req.user.id, {
      trackingToken,
      trackingTokenExpiry: new Date(Date.now() + 2 * 60 * 60 * 1000),
      latitude,
      longitude,
    });

    const message =
      `🚨 EMERGENCY ALERT 🚨\n` +
      `${user.name} needs help RIGHT NOW!\n\n` +
      `📍 Last known location (${timestamp}):\n${googleMapsLink}\n\n` +
      `🔴 Live tracking link (valid 2 hrs):\n${liveTrackingLink}\n\n` +
      `Please call them or contact emergency services (112) immediately.`;

    let successCount = 0;
    let failedCount = 0;

    if (twilioClient) {
      // Send real SMS to all emergency contacts in parallel
      const smsPromises = user.emergencyContacts.map((contact) =>
        twilioClient.messages.create({
          body: message,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: contact.phone,
        })
      );
      const results = await Promise.allSettled(smsPromises);
      successCount = results.filter((r) => r.status === "fulfilled").length;
      failedCount = results.filter((r) => r.status === "rejected").length;
    } else {
      // DEMO mode: simulate successful send
      successCount = user.emergencyContacts.length;
      console.log(
        `📩 [DEMO] SOS alert would be sent to ${successCount} contacts:\n${message}`
      );
    }

    res.json({
      success: true,
      message: twilioClient
        ? `SOS alert sent to ${successCount} contact(s).`
        : `SOS Sent Successfully! (Demo mode — ${successCount} contacts would be notified)`,
      failedCount,
      trackingToken,
      demoMode: !twilioClient,
    });
  } catch (error) {
    console.error("SOS Error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to send SOS alert" });
  }
};

// ── @route  GET /api/sos/track/:token ───────────────────────
// ── @access Public (shared with emergency contacts) ──────────
const getTrackingData = async (req, res) => {
  try {
    const user = await User.findActiveTrackingToken(req.params.token);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "Tracking link expired or invalid" });
    }

    res.json({
      success: true,
      userName: user.name,
      token: req.params.token,
      active: user.active,
      cancelled: user.cancelled,
      latitude: user.latitude,
      longitude: user.longitude,
      locationUpdatedAt: user.locationUpdatedAt,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateTrackingLocation = async (req, res) => {
  const { latitude, longitude } = req.body;
  const lat = Number(latitude);
  const lon = Number(longitude);

  if (
    latitude === undefined ||
    latitude === null ||
    longitude === undefined ||
    longitude === null ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return res
      .status(400)
      .json({ success: false, message: "Valid coordinates are required" });
  }

  try {
    const updated = await User.updateTrackingLocation(
      req.user.id,
      req.params.token,
      lat,
      lon
    );
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Tracking session is no longer active",
      });
    }
    res.json({ success: true, locationUpdatedAt: new Date() });
  } catch (error) {
    console.error("Tracking location update error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to update tracking location" });
  }
};

// ── @route  DELETE /api/sos/cancel ──────────────────────────
// ── @access Private ──────────────────────────────────────────
const cancelSOS = async (req, res) => {
  try {
    await User.cancelSOS(req.user.id);
    res.json({
      success: true,
      message: "SOS cancelled. You are marked safe.",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route  GET /api/sos/history ─────────────────────────────
// ── @access Private ──────────────────────────────────────────
const getAlertHistory = async (req, res) => {
  try {
    res.json({
      success: true,
      history: await User.getAlertHistory(req.user.id),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  triggerSOS,
  getTrackingData,
  updateTrackingLocation,
  cancelSOS,
  getAlertHistory,
};
