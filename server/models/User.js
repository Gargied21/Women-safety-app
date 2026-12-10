// server/models/User.js
// Mongoose schema for users with embedded emergency contacts

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// ── Sub-schema: Emergency Contact ───────────────────────────
const emergencyContactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Contact name is required"],
    trim: true,
  },
  phone: {
    type: String,
    required: [true, "Contact phone number is required"],
    // E.164 international format: +919876543210
    match: [/^\+[1-9]\d{1,14}$/, "Please use E.164 format (e.g. +919876543210)"],
  },
  relationship: {
    type: String,
    enum: ["family", "friend", "colleague", "other"],
    default: "other",
  },
});

// ── Sub-schema: SOS Alert History ───────────────────────────
const alertHistorySchema = new mongoose.Schema({
  triggeredAt: { type: Date, default: Date.now },
  latitude: Number,
  longitude: Number,
  contactsNotified: { type: Number, default: 0 },
  cancelledAt: { type: Date, default: null },
});

// ── Main User Schema ─────────────────────────────────────────
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please use a valid email address"],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      match: [/^\+[1-9]\d{1,14}$/, "Please use E.164 format (e.g. +919876543210)"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false, // Never return password in queries by default
    },
    emergencyContacts: {
      type: [emergencyContactSchema],
      validate: {
        validator: (v) => v.length <= 5,
        message: "You can have at most 5 emergency contacts",
      },
      default: [],
    },
    alertHistory: {
      type: [alertHistorySchema],
      default: [],
    },
    // Tracking session token for sharing live location with contacts
    trackingToken: { type: String, default: null },
    trackingTokenExpiry: { type: Date, default: null },
  },
  { timestamps: true }
);

// ── Hash password before saving ──────────────────────────────
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// ── Compare entered password with stored hash ────────────────
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
