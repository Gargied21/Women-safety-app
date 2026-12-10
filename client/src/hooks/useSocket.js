// client/src/hooks/useSocket.js
// Custom hook wrapping Socket.io — live location broadcasting and watching

import { useEffect, useRef, useCallback } from "react";
import { io } from "socket.io-client";
import { apiBaseUrl } from "../utils/api";

const useSocket = () => {
  const socketRef = useRef(null);

  useEffect(() => {
    // Connect to the backend Socket.io server
    socketRef.current = io(apiBaseUrl, {
      transports: ["websocket"],
      autoConnect: true,
    });

    socketRef.current.on("connect", () => {
      console.log("🔌 Socket connected:", socketRef.current.id);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  // ── Start broadcasting live location (called after SOS trigger) ──
  const startBroadcasting = useCallback(
    (token, getLocationFn, intervalMs = 5000) => {
      if (!socketRef.current) return;

      // Join the private room for this SOS session
      socketRef.current.emit("join-tracking-room", { token });

      // Broadcast location every 5 seconds
      const intervalId = setInterval(async () => {
        try {
          const coords = await getLocationFn();
          socketRef.current?.emit("update-location", {
            token,
            latitude: coords.latitude,
            longitude: coords.longitude,
          });
        } catch (e) {
          console.error("Failed to get location for broadcast:", e);
        }
      }, intervalMs);

      // Return cleanup function
      return () => clearInterval(intervalId);
    },
    []
  );

  // ── Emergency contact watches live location ──────────────────────
  const watchLocation = useCallback(
    (token, onLocationUpdate, onTrackingEnded) => {
      if (!socketRef.current) return;

      socketRef.current.emit("watch-location", { token });
      socketRef.current.on("location-update", onLocationUpdate);
      socketRef.current.on("tracking-ended", onTrackingEnded);

      return () => {
        socketRef.current?.off("location-update", onLocationUpdate);
        socketRef.current?.off("tracking-ended", onTrackingEnded);
      };
    },
    []
  );

  // ── Notify all watchers that SOS was cancelled ───────────────────
  const emitSOSCancelled = useCallback((token) => {
    socketRef.current?.emit("sos-cancelled", { token });
  }, []);

  return {
    socket: socketRef.current,
    startBroadcasting,
    watchLocation,
    emitSOSCancelled,
  };
};

export default useSocket;
