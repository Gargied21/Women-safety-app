// server/controllers/authController.js
// Handles user registration, login, profile fetch

const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

// Generate a signed JWT valid for 7 days
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// ── @route  POST /api/auth/register ─────────────────────────
// ── @access Public ───────────────────────────────────────────
const register = async (req, res) => {
  const { name, email, phone, password } = req.body;

  try {
    const userExists = await User.findByEmail(email);
    if (userExists) {
      return res
        .status(400)
        .json({ success: false, message: "Email already registered" });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const user = await User.create({
      name,
      email,
      phone,
      password: await bcrypt.hash(password, 12),
    });

    res.status(201).json({
      success: true,
      token: generateToken(user.id),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        emergencyContacts: user.emergencyContacts,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    if (error.code === "23505") {
      return res
        .status(400)
        .json({ success: false, message: "Email already registered" });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

// ── @route  POST /api/auth/login ─────────────────────────────
// ── @access Public ───────────────────────────────────────────
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Find user and include password for comparison
    const user = await User.findByEmail(email);
    if (
      !user ||
      typeof password !== "string" ||
      !(await bcrypt.compare(password, user.password))
    ) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    res.json({
      success: true,
      token: generateToken(user.id),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        emergencyContacts: user.emergencyContacts,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @route  GET /api/auth/me ─────────────────────────────────
// ── @access Private ──────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User no longer exists" });
    }
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { register, login, getMe };
