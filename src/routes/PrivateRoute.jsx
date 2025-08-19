// src/routes/Guards.jsx
import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Spinner } from "react-bootstrap";
import { useAuth } from "../context/AuthContext";

function CenterSpinner() {
  return (
    <div
      className="d-flex align-items-center justify-content-center"
      style={{ minHeight: 200 }}
    >
      <Spinner />
    </div>
  );
}

// Require a logged-in user (any role)
export function RequireAuth() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <CenterSpinner />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

// Require admin role
export function RequireAdmin() {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <CenterSpinner />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (!isAdmin) {
    // Not an admin: bounce to account (or a 403 page)
    return <Navigate to="/my-account" replace />;
  }
  return <Outlet />;
}

// Optional: Require customer (non-admin) area
export function RequireCustomer() {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <CenterSpinner />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (isAdmin) {
    // If you want admins out of customer-only pages
    return <Navigate to="/admin-panel" replace />;
  }
  return <Outlet />;
}
