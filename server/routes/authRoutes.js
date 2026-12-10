// server/routes/authRoutes.js
// Authentication routes: register, login, get profile

const express = require("express");
const router = express.Router();
const { register, login, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// POST /api/auth/register  — Create a new user account
router.post("/register", register);

// POST /api/auth/login     — Login with email + password, receive JWT
router.post("/login", login);

// GET  /api/auth/me        — Get logged-in user profile (private)
router.get("/me", protect, getMe);

module.exports = router;
