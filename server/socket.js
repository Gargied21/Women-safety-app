// server/socket.js
// Handles real-time live location broadcasting via Socket.io

const { Server } = require("socket.io");

let io;

const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // User in distress joins their private tracking room (keyed by trackingToken)
    socket.on("join-tracking-room", ({ token }) => {
      socket.join(`track-${token}`);
      console.log(`📡 Broadcaster joined room: track-${token}`);
    });

    // User broadcasts live GPS coordinates every 5 seconds
    socket.on("update-location", ({ token, latitude, longitude }) => {
      // Broadcast to all emergency contacts watching this room
      socket.to(`track-${token}`).emit("location-update", {
        latitude,
        longitude,
        timestamp: new Date(),
      });
    });

    // Emergency contact joins to watch live location
    socket.on("watch-location", ({ token }) => {
      socket.join(`track-${token}`);
      console.log(`👁  Watcher joined room: track-${token}`);
    });

    // User triggers safe cancellation — notify all watchers
    socket.on("sos-cancelled", ({ token }) => {
      io.to(`track-${token}`).emit("tracking-ended", {
        message: "The user has marked themselves as safe.",
      });
    });

    socket.on("disconnect", () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error("Socket.io not initialized");
  return io;
};

module.exports = { initSocket, getIO };
