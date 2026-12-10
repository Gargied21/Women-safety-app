// server/server.js
// Main entry point — starts Express + Socket.io server

require("dotenv").config();
const express = require("express");
const http = require("http");
const path = require("path");
const cors = require("cors");
const { connectDB } = require("./config/db");
const { initSocket } = require("./socket");

// Route imports
const authRoutes = require("./routes/authRoutes");
const sosRoutes = require("./routes/sosRoutes");
const contactRoutes = require("./routes/contactRoutes");

const app = express();
const httpServer = http.createServer(app);

// Init Socket.io for real-time live location tracking
initSocket(httpServer);

// ── Middleware ──────────────────────────────────────────────
app.use(
  cors({
    origin:
      process.env.CLIENT_URL ||
      process.env.RENDER_EXTERNAL_URL ||
      "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());

// ── REST API Routes ─────────────────────────────────────────
app.use("/api/auth", authRoutes);      // POST /register, POST /login, GET /me
app.use("/api/contacts", contactRoutes); // GET, POST, DELETE /contacts/:id
app.use("/api/sos", sosRoutes);        // POST /trigger, DELETE /cancel, GET /track/:token

// Health check endpoint
app.get("/api/health", (req, res) =>
  res.json({ status: "OK", timestamp: new Date(), app: "SafeGuard Women Safety API" })
);

// Keep unknown API requests as JSON 404 responses.
app.use("/api", (req, res) =>
  res.status(404).json({ success: false, message: "Route not found" })
);

// Serve the React app when the client build exists (production deployment).
const clientBuildPath = path.join(__dirname, "../client/build");
app.use(express.static(clientBuildPath));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  res.sendFile(path.join(clientBuildPath, "index.html"), (error) => {
    if (error) next(error);
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  httpServer.listen(PORT, () => {
    console.log(`\n🛡️  SafeGuard Safety Server running on port ${PORT}`);
    console.log(`📡 API ready at http://localhost:${PORT}/api`);
    console.log(`🔌 WebSocket ready for live tracking\n`);
  });
};

startServer().catch((error) => {
  console.error("❌ PostgreSQL startup error:", error);
  process.exit(1);
});
