// client/src/pages/TrackingReceiver.jsx
// Public page — emergency contacts open this link to watch live location
// No authentication required. Receives location updates through API polling.

import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import api from "../utils/api";
import useLiveTracking from "../hooks/useLiveTracking";

// Dynamically load Leaflet only on client (avoids SSR issues)
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet default icon path issue with webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Custom red icon for person in distress
const redIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// Component to pan the map as location updates
const MapPanner = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    if (position) map.setView(position, map.getZoom());
  }, [position, map]);
  return null;
};

const TrackingReceiver = () => {
  const { token } = useParams();
  const { watchLocation } = useLiveTracking();

  const [status, setStatus] = useState("loading"); // loading | active | ended | error
  const [userName, setUserName] = useState("");
  const [position, setPosition] = useState(null); // { latitude, longitude }
  const [lastUpdate, setLastUpdate] = useState(null);
  const [updateCount, setUpdateCount] = useState(0);
  const cleanupRef = useRef(null);

  useEffect(() => {
    // 1. Verify the tracking token is valid
    api
      .get(`/api/sos/track/${token}`)
      .then((res) => {
        setUserName(res.data.userName);
        if (!res.data.active) {
          setStatus(res.data.cancelled ? "ended" : "error");
          return;
        }
        if (res.data.latitude !== null && res.data.longitude !== null) {
          setPosition({
            latitude: res.data.latitude,
            longitude: res.data.longitude,
          });
          setLastUpdate(
            res.data.locationUpdatedAt
              ? new Date(res.data.locationUpdatedAt)
              : null
          );
        }
        setStatus("active");

        // 2. Poll for location updates while the tracking session is active.
        cleanupRef.current = watchLocation(
          token,
          // onLocationUpdate
          ({ latitude, longitude, timestamp }) => {
            setPosition({ latitude, longitude });
            setLastUpdate(timestamp ? new Date(timestamp) : new Date());
            setUpdateCount((c) => c + 1);
          },
          // onTrackingEnded
          ({ cancelled }) => {
            setStatus(cancelled ? "ended" : "error");
          }
        );
      })
      .catch(() => {
        setStatus("error");
      });

    return () => {
      cleanupRef.current?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // ── Loading ─────────────────────────────────────────────────
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
        <p className="text-gray-400 text-sm animate-pulse">Verifying tracking link…</p>
      </div>
    );
  }

  // ── Error / expired ─────────────────────────────────────────
  if (status === "error") {
    return (
      <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center px-6 text-center gap-4">
        <div className="text-5xl">🔗</div>
        <h2 className="text-white font-bold text-xl">Link Expired or Invalid</h2>
        <p className="text-gray-400 text-sm max-w-xs">
          This tracking link has expired (after 2 hours) or is no longer active.
          Please contact the person directly or call emergency services.
        </p>
        <a
          href="tel:112"
          className="mt-4 px-6 py-3 rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-500 transition-colors"
        >
          🆘 Call 112 (Emergency)
        </a>
      </div>
    );
  }

  // ── SOS Ended / person is safe ──────────────────────────────
  if (status === "ended") {
    return (
      <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center px-6 text-center gap-4">
        <div className="w-20 h-20 rounded-full bg-green-500/20 border-2 border-green-500/40 flex items-center justify-center text-4xl">
          ✅
        </div>
        <h2 className="text-white font-bold text-xl">{userName} Is Safe</h2>
        <p className="text-gray-400 text-sm max-w-xs">
          {userName} has marked themselves as safe and cancelled the SOS alert.
          Tracking has ended.
        </p>
      </div>
    );
  }

  // ── Active tracking ─────────────────────────────────────────
  const mapCenter = position
    ? [position.latitude, position.longitude]
    : [20.5937, 78.9629]; // Default: center of India

  return (
    <div className="min-h-screen bg-dark-950 flex flex-col">
      {/* Header */}
      <div className="bg-red-600/90 backdrop-blur-md px-4 py-3 text-center animate-pulse">
        <p className="text-white font-bold text-sm tracking-wide">
          🚨 LIVE TRACKING — {userName?.toUpperCase()} NEEDS HELP
        </p>
      </div>

      {/* Status bar */}
      <div className="px-4 py-3 bg-dark-900/80 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
          </span>
          <span className="text-white text-sm font-semibold">{userName}</span>
          <span className="text-gray-400 text-xs">is broadcasting live</span>
        </div>
        {lastUpdate && (
          <span className="text-gray-500 text-xs">
            Updated {lastUpdate.toLocaleTimeString()}
          </span>
        )}
      </div>

      {/* Map */}
      <div className="flex-1" style={{ minHeight: "60vh" }}>
        {position ? (
          <MapContainer
            center={mapCenter}
            zoom={15}
            style={{ height: "100%", width: "100%", minHeight: "60vh" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapPanner position={mapCenter} />
            <Marker position={mapCenter} icon={redIcon}>
              <Popup>
                <strong>{userName}</strong>
                <br />
                {position.latitude.toFixed(5)}, {position.longitude.toFixed(5)}
                <br />
                <small>Updated: {lastUpdate?.toLocaleTimeString()}</small>
              </Popup>
            </Marker>
          </MapContainer>
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-6" style={{ minHeight: "60vh" }}>
            <div className="w-10 h-10 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
            <p className="text-gray-400 text-sm">
              Waiting for {userName}'s location to arrive…
            </p>
            <p className="text-gray-600 text-xs">
              Location updates every 5 seconds
            </p>
          </div>
        )}
      </div>

      {/* Bottom info */}
      <div className="px-4 py-4 bg-dark-900/90 border-t border-white/5 space-y-3">
        {position && (
          <div className="glass-card p-3 flex items-center gap-3">
            <span className="text-xl">📍</span>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-semibold">Current Location</p>
              <p className="text-gray-400 text-xs truncate">
                {position.latitude.toFixed(5)}°N, {position.longitude.toFixed(5)}°E
              </p>
            </div>
            <a
              href={`https://www.google.com/maps?q=${position.latitude},${position.longitude}`}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 bg-blue-600 text-white text-xs rounded-lg font-semibold hover:bg-blue-500 transition-colors shrink-0"
            >
              Open Maps
            </a>
          </div>
        )}

        <div className="flex gap-2">
          <a
            href="tel:112"
            className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-white text-sm font-bold rounded-xl text-center transition-colors"
          >
            🆘 Call 112
          </a>
          <a
            href="tel:1091"
            className="flex-1 py-3 bg-orange-600 hover:bg-orange-500 text-white text-sm font-bold rounded-xl text-center transition-colors"
          >
            👩 Women Helpline
          </a>
        </div>

        <p className="text-center text-xs text-gray-600">
          {updateCount > 0 ? `${updateCount} location update${updateCount !== 1 ? "s" : ""} received` : "Waiting for location…"}
          {" · "}Tracking auto-expires in 2 hours
        </p>
      </div>
    </div>
  );
};

export default TrackingReceiver;
