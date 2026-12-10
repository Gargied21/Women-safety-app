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

  if (!latitude || !longitude) {
    return res
      .status(400)
      .json({ success: false, message: "Coordinates are required" });
  }

  try {
    const user = await User.findById(req.user.id);

    if (!user.emergencyContacts || user.emergencyContacts.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No emergency contacts found. Please add at least one contact first.",
      });
    }

    // Generate unique tracking token valid for 2 hours
    const trackingToken = crypto.randomBytes(32).toString("hex");
    const googleMapsLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
    const liveTrackingLink = `${process.env.CLIENT_URL}/track/${trackingToken}`;
    const timestamp = new Date().toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
    });

    // Save tracking token to user document
    user.trackingToken = trackingToken;
    user.trackingTokenExpiry = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hrs

    // Record alert in history
    user.alertHistory.push({
      triggeredAt: new Date(),
      latitude,
      longitude,
      contactsNotified: user.emergencyContacts.length,
    });

    await user.save();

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
    const user = await User.findOne({
      trackingToken: req.params.token,
      trackingTokenExpiry: { $gt: new Date() },
    }).select("name trackingToken");

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "Tracking link expired or invalid" });
    }

    res.json({
      success: true,
      userName: user.name,
      token: req.params.token,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route  DELETE /api/sos/cancel ──────────────────────────
// ── @access Private ──────────────────────────────────────────
const cancelSOS = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.id, {
      trackingToken: null,
      trackingTokenExpiry: null,
    });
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
    const user = await User.findById(req.user.id).select("alertHistory");
    res.json({
      success: true,
      history: (user.alertHistory || []).reverse().slice(0, 10), // latest 10
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { triggerSOS, getTrackingData, cancelSOS, getAlertHistory };
