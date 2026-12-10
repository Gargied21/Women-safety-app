// server/middleware/authMiddleware.js
// JWT authentication middleware — protects private routes

const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  let token;

  // Check for Bearer token in Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "Not authorized — no token provided" });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res
      .status(401)
      .json({ success: false, message: "Token is invalid or expired" });
  }

  try {
    req.user = await User.findById(decoded.id);
    if (!req.user) {
      return res
        .status(401)
        .json({ success: false, message: "User no longer exists" });
    }
    next();
  } catch (error) {
    console.error("Authentication database lookup failed:", error);
    res.status(500).json({ success: false, message: "Failed to verify user" });
  }
};

module.exports = { protect };
