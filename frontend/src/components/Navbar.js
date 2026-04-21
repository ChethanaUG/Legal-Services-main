import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-logo">Legal Marketplace</div>

      <ul className="navbar-links">
        {/* Common links — hidden for admin */}
        {user?.role !== "admin" && (
          <li><Link to="/">Home</Link></li>
        )}
        {(!user || (user.role !== "lawyer" && user.role !== "admin")) && (
          <li><Link to="/listings">Listings</Link></li>
        )}

        {/* Admin links */}
        {user?.role === "admin" && (
          <li><Link to="/admin/verifications">Verification Panel</Link></li>
        )}

        {user ? (
          <>
            {/* Lawyer links */}
            {user.role === "lawyer" && (
              <>
                <li><Link to="/lawyer">Dashboard</Link></li>
                <li><Link to="/lawyer/verify">Verify</Link></li>
              </>
            )}

            {/* User links — Dashboard only, no Start Service Request */}
            {user.role === "user" && (
              <>
                <li><Link to="/user">Dashboard</Link></li>
              </>
            )}

            {/* Logout */}
            <li>
              <button
                onClick={handleLogout}
                className="logout-btn"
                style={{
                  background: "transparent",
                  border: "none",
                  color: "white",
                  cursor: "pointer",
                  fontSize: "16px"
                }}
              >
                Logout
              </button>
            </li>
          </>
        ) : (
          <>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/register">Register</Link></li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
