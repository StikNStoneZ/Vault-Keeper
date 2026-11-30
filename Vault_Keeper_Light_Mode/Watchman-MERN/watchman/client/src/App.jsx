import React, { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { api } from "./api";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const [token, setToken] = useState(
    localStorage.getItem("watchman_token")
  );

  const [displayName, setDisplayName] = useState(
    localStorage.getItem("watchman_username") || ""
  );

  const [configured, setConfigured] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api.status()
      .then((data) => setConfigured(data.setup))
      .catch(() => setConfigured(false))
      .finally(() => setChecking(false));
  }, []);

  const authenticate = (newToken, username = "") => {
    localStorage.setItem("watchman_token", newToken);
    setToken(newToken);

    if (username) {
      localStorage.setItem("watchman_username", username);
      setDisplayName(username);
    } else {
      localStorage.removeItem("watchman_username");
      setDisplayName("");
    }
  };

  const logout = () => {
    localStorage.removeItem("watchman_token");
    setToken(null);
  };

  if (checking) {
    return <div className="splash">VAULT KEEPER</div>;
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          token ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Login
              configured={configured}
              onAuthenticated={authenticate}
              onConfigured={() => setConfigured(true)}
            />
          )
        }
      />

      <Route
        path="/dashboard"
        element={
          token ? (
            <Dashboard
              token={token}
              onLogout={logout}
              displayName={displayName}
            />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}