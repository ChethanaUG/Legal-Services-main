import React from "react";
import { Navigate } from "react-router-dom";

// Component wrapper to safeguard routes based on role
function ProtectedRoute({ children, roleRequired }) {
  const token = localStorage.getItem("token");
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch (e) {
    user = null;
  }

  // 1. Not logged in -> Redirect to login
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // 2. Role specified, but role mismatch -> Redirect accordingly
  if (roleRequired && user.role !== roleRequired) {
    if (user.role === "admin") return <Navigate to="/admin/verifications" replace />;
    if (user.role === "lawyer") return <Navigate to="/lawyer" replace />;
    return <Navigate to="/user" replace />;
  }

  // Permitted
  return children;
}

export default ProtectedRoute;
