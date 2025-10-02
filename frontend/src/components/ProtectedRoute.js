import React from "react";
import { Navigate } from "react-router-dom";
import { apiUtils } from "../api";

export default function ProtectedRoute({ children, role }) {
  // UPDATED: Using utility functions from api.js
  const isAuthenticated = apiUtils.isAuthenticated();
  const userRole = apiUtils.getCurrentUserRole();

  if (!isAuthenticated) return <Navigate to="/" replace />;
  if (role && userRole !== role) return <Navigate to="/" replace />;

  return children;
}
