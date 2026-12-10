// client/src/hooks/useGeolocation.js
// Custom hook for browser Geolocation API — one-shot and continuous tracking

import { useState, useEffect, useRef } from "react";

const useGeolocation = (options = {}) => {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const watchIdRef = useRef(null);

  const defaultOptions = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 0,
    ...options,
  };

  // ── One-shot location fetch ──────────────────────────────
  const getLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        const err = "Geolocation is not supported by this browser.";
        setError(err);
        reject(err);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            timestamp: pos.timestamp,
          };
          setLocation(coords);
          resolve(coords);
        },
        (err) => {
          const msg =
            err.code === 1
              ? "Location permission denied. Please allow location access in your browser."
              : "Unable to determine your location. Try again.";
          setError(msg);
          reject(msg);
        },
        defaultOptions
      );
    });
  };

  // ── Continuous tracking for SOS location updates ─────────
  const startTracking = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported.");
      return;
    }
    setIsTracking(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: pos.timestamp,
        });
        setError(null);
      },
      (err) => setError("Location tracking error: " + err.message),
      defaultOptions
    );
  };

  const stopTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
  };

  // Cleanup on component unmount
  useEffect(() => {
    return () => stopTracking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { location, error, isTracking, getLocation, startTracking, stopTracking };
};

export default useGeolocation;
