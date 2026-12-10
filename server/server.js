// server/server.js
// Main entry point — starts Express + Socket.io server

require("dotenv").config();
const express = require("express");
const http = require("http");
const path = require("path");
const { connectDB } = require("./config/db");
const { initSocket } = require("./socket");
const app = require("./app");
const httpServer = http.createServer(app);

// Init Socket.io for real-time live location tracking
initSocket(httpServer);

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
