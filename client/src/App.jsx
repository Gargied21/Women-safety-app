// client/src/App.jsx
// Root component — routing, auth guards, and page transitions

import React, { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import TrackingReceiver from "./pages/TrackingReceiver";

// ── Protected route: redirect to /login if not authenticated ─
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin mb-4" />
        <p className="text-purple-400 font-medium animate-pulse tracking-widest uppercase text-xs">
          Loading SafeGuard...
        </p>
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
};

// ── Public route: redirect to / if already logged in ─────────
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/" replace /> : children;
};

// ── Smooth fade transition wrapper ───────────────────────────
const PageWrapper = ({ children }) => {
  const location = useLocation();
  const [displayChildren, setDisplayChildren] = useState(children);
  const [transitionClass, setTransitionClass] = useState("animate-fade-in");

  useEffect(() => {
    window.scrollTo(0, 0);
    if (children !== displayChildren) {
      setTransitionClass("opacity-0 scale-95");
      const timeout = setTimeout(() => {
        setDisplayChildren(children);
        setTransitionClass("animate-fade-in");
      }, 150);
      return () => clearTimeout(timeout);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  return (
    <div className={`transition-all duration-300 ${transitionClass}`}>
      {displayChildren}
    </div>
  );
};

// ── App Routes ────────────────────────────────────────────────
const AppRoutes = () => (
  <Routes>
    {/* Public tracking page — accessible by emergency contacts (no auth) */}
    <Route
      path="/track/:token"
      element={
        <PageWrapper>
          <TrackingReceiver />
        </PageWrapper>
      }
    />

    {/* Auth pages — redirect to dashboard if already logged in */}
    <Route
      path="/login"
      element={
        <PublicRoute>
          <PageWrapper>
            <Login />
          </PageWrapper>
        </PublicRoute>
      }
    />
    <Route
      path="/register"
      element={
        <PublicRoute>
          <PageWrapper>
            <Register />
          </PageWrapper>
        </PublicRoute>
      }
    />

    {/* Protected dashboard — main app */}
    <Route
      path="/"
      element={
        <ProtectedRoute>
          <div className="min-h-screen bg-dark-900 flex flex-col">
            <Navbar />
            <PageWrapper>
              <Dashboard />
            </PageWrapper>
          </div>
        </ProtectedRoute>
      }
    />

    {/* Fallback — redirect to dashboard */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
