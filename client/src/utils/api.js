// client/src/utils/api.js
// Pre-configured Axios instance with JWT auth interceptors

import axios from "axios";

export const apiBaseUrl =
  process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:5000"
    : window.location.origin);

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: { "Content-Type": "application/json" },
});

// ── Request Interceptor: Attach JWT to every request ─────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("safetyToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor: Handle expired token globally ───────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear and redirect to login
      localStorage.removeItem("safetyToken");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
