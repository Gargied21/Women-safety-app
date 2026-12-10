// client/src/components/SafePlacesMap.jsx
// Interactive map showing nearby police stations and hospitals
// Uses Leaflet + OpenStreetMap + Overpass API for real place data

import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import useGeolocation from "../hooks/useGeolocation";

// Fix Leaflet's default icon path issue with bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Custom place marker icons
const createIcon = (color, emoji) =>
  L.divIcon({
    html: `<div style="background:${color};width:36px;height:36px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;border:2px solid rgba(255,255,255,0.8);box-shadow:0 0 15px ${color}80;font-size:16px;">
      <span style="transform:rotate(45deg)">${emoji}</span>
    </div>`,
    className: "",
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  });

const policeIcon   = createIcon("#3b82f6", "🚔");
const hospitalIcon = createIcon("#ef4444", "🏥");
const userIcon     = createIcon("#a855f7", "📍");

// Auto-recenter map when position updates
const RecenterMap = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo(position, 14, { duration: 1.5 });
  }, [position, map]);
  return null;
};

// Fetch nearby places using Overpass API (OpenStreetMap data)
const fetchNearbyPlaces = async (lat, lng, type) => {
  const query =
    type === "police"
      ? `node["amenity"="police"](around:3000,${lat},${lng});`
      : `node["amenity"~"hospital|clinic"](around:3000,${lat},${lng});`;
  const res = await fetch(
    `https://overpass-api.de/api/interpreter?data=[out:json];${query}out 10;`
  );
  const data = await res.json();
  return data.elements.map((el) => ({
    id: el.id,
    lat: el.lat,
    lon: el.lon,
    name: el.tags?.name || (type === "police" ? "Police Station" : "Hospital / Clinic"),
    phone: el.tags?.phone || el.tags?.["contact:phone"] || "—",
    type,
  }));
};

const SafePlacesMap = () => {
  const { location, error, getLocation } = useGeolocation();
  const [places, setPlaces] = useState([]);
  const [loadingPlaces, setLoadingPlaces] = useState(false);
  const [filter, setFilter] = useState("all");
  const [mapReady, setMapReady] = useState(false);

  const loadLocation = async () => {
    try {
      setLoadingPlaces(true);
      const coords = await getLocation();
      const [police, hospitals] = await Promise.all([
        fetchNearbyPlaces(coords.latitude, coords.longitude, "police"),
        fetchNearbyPlaces(coords.latitude, coords.longitude, "hospital"),
      ]);
      setPlaces([...police, ...hospitals]);
      setMapReady(true);
    } catch (e) {
      console.error("Map load error:", e);
    } finally {
      setLoadingPlaces(false);
    }
  };

  const filteredPlaces = places.filter(
    (p) => filter === "all" || p.type === filter
  );
  const position = location
    ? [location.latitude, location.longitude]
    : [20.5937, 78.9629]; // Default: India center

  return (
    <div className="glass-card overflow-hidden flex flex-col">
      {/* Header + filter */}
      <div className="p-4 border-b border-white/5 flex items-center justify-between flex-wrap gap-3">
        <h3 className="font-bold text-white text-lg flex items-center gap-2">
          🗺️ Safe Places Nearby
        </h3>
        <div className="flex gap-2 flex-wrap">
          {["all", "police", "hospital"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${
                filter === f
                  ? "bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-glow-purple"
                  : "bg-white/5 text-gray-400 hover:bg-white/10 border border-white/5"
              }`}
            >
              {f === "police" ? "🚔 Police" : f === "hospital" ? "🏥 Hospitals" : "🔍 All"}
            </button>
          ))}
        </div>
      </div>

      {/* Map area */}
      <div className="h-[350px] relative dark-map-container">
        {/* Overlay before map loads */}
        {!mapReady && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-dark-900/80 backdrop-blur-sm z-10 gap-3 text-center px-4">
            {loadingPlaces ? (
              <>
                <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
                <p className="text-sm text-purple-300 animate-pulse">
                  Finding safe places near you...
                </p>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-full bg-purple-500/10 flex items-center justify-center text-3xl mb-2">
                  📍
                </div>
                <p className="text-gray-400 text-sm mb-2">
                  Allow location to find nearby police stations & hospitals
                </p>
                <button
                  id="find-safe-places-btn"
                  onClick={loadLocation}
                  className="btn-gradient py-2.5 px-6 text-sm"
                >
                  Find Safe Places
                </button>
                {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
              </>
            )}
          </div>
        )}

        <MapContainer
          center={position}
          zoom={13}
          style={{ height: "100%", width: "100%" }}
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          {location && (
            <>
              <RecenterMap position={[location.latitude, location.longitude]} />
              <Marker position={[location.latitude, location.longitude]} icon={userIcon}>
                <Popup>
                  <strong>📍 You are here</strong>
                </Popup>
              </Marker>
              <Circle
                center={[location.latitude, location.longitude]}
                radius={location.accuracy || 100}
                color="#a855f7"
                fillColor="#a855f7"
                fillOpacity={0.15}
                weight={2}
              />
            </>
          )}
          {filteredPlaces.map((place) => (
            <Marker
              key={place.id}
              position={[place.lat, place.lon]}
              icon={place.type === "police" ? policeIcon : hospitalIcon}
            >
              <Popup>
                <div className="text-sm">
                  <strong className="text-white text-base block mb-1">{place.name}</strong>
                  <span className="text-gray-400 text-xs">
                    {place.type === "police" ? "🚔 Police Station" : "🏥 Hospital / Clinic"}
                  </span>
                  <br />
                  {place.phone !== "—" && (
                    <span className="text-gray-300 inline-block mt-1">📞 {place.phone}</span>
                  )}
                  <br />
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lon}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-3 px-3 py-1.5 bg-purple-500/20 text-purple-400 rounded-lg text-xs font-semibold hover:bg-purple-500/30 transition-colors"
                  >
                    Get Directions →
                  </a>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Footer status bar */}
      {mapReady && (
        <div className="px-4 py-3 bg-white/[0.02] text-xs text-gray-400 flex justify-between items-center border-t border-white/5">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Found {filteredPlaces.length} places within 3km
          </span>
          <button
            onClick={loadLocation}
            className="text-purple-400 font-semibold hover:text-purple-300 transition-colors flex items-center gap-1"
          >
            <span className="text-lg">↻</span> Refresh
          </button>
        </div>
      )}
    </div>
  );
};

export default SafePlacesMap;
