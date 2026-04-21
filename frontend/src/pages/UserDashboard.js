import React, { useEffect, useState } from "react";
import "../styles/UserDashboard.css";

export default function UserDashboard() {
  const [bookings, setBookings] = useState([]);
  const [editing, setEditing] = useState(false);

  const [user] = useState(() => {
    try { return JSON.parse(localStorage.getItem("user")) || {}; }
    catch { return {}; }
  });

  const profileKey = `userProfile_${user.username || "guest"}`;
  const bookingsKey = `bookings_${user.username || "guest"}`;

  const [profile, setProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(profileKey)) || { fullName: "", email: "", phone: "", place: "" };
    } catch { return { fullName: "", email: "", phone: "", place: "" }; }
  });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(profileKey));
      setProfile(saved || { fullName: "", email: "", phone: "", place: "" });
    } catch {}

    const token = localStorage.getItem("token");
    if (token) {
      // Clear stale old localStorage booking keys from the old flow
      localStorage.removeItem("bookings");

      fetch("http://localhost:5001/api/bookings/my", {
        headers: { "x-auth-token": token }
      })
        .then(res => res.ok ? res.json() : [])
        .then(data => setBookings(Array.isArray(data) ? data : []))
        .catch(() => {
          const saved = JSON.parse(localStorage.getItem(bookingsKey)) ||
            JSON.parse(localStorage.getItem("bookings")) || [];
          setBookings(saved);
        });
    } else {
      const saved = JSON.parse(localStorage.getItem(bookingsKey)) ||
        JSON.parse(localStorage.getItem("bookings")) || [];
      setBookings(saved);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.username]);

  const handleChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value });

  const saveProfile = () => {
    localStorage.setItem(profileKey, JSON.stringify(profile));
    setEditing(false);
  };

  const historyGroups = [
    { label: "🗓️ Scheduled Appointments", statuses: ["accepted", "completed", "scheduled"], color: "#4ade80" },
    { label: "⏳ Pending Requests",        statuses: ["pending", "pending approval"],       color: "#fbbf24" },
    { label: "❌ Rejected Appointments",   statuses: ["rejected"],                          color: "#f87171" },
  ];

  return (
    <div className="ud-wrapper">
      {/* Welcome Banner */}
      <div className="ud-banner">
        <div className="ud-banner-text">
          <h1>Welcome back, <span>{user.username || "Client"}</span> 👋</h1>
          <p>Manage your legal requests and keep your profile up to date.</p>
        </div>
      </div>

      {/* Main 2-column grid */}
      <div className="ud-grid">

        {/* LEFT — Profile Details */}
        <div className="ud-card">
          <div className="ud-card-header">
            <h2>Profile Details</h2>
            <button className="ud-edit-btn" onClick={() => editing ? saveProfile() : setEditing(true)}>
              {editing ? "💾 Save" : "✏️ Edit"}
            </button>
          </div>

          {editing ? (
            <div className="ud-form">
              {[
                { name: "fullName", placeholder: "Full Name",    icon: "👤" },
                { name: "email",    placeholder: "Email",        icon: "✉️" },
                { name: "phone",    placeholder: "Phone Number", icon: "📞" },
                { name: "place",    placeholder: "City / Place", icon: "📍" },
              ].map(({ name, placeholder, icon }) => (
                <div className="ud-input-group" key={name}>
                  <span className="ud-input-icon">{icon}</span>
                  <input
                    name={name}
                    placeholder={placeholder}
                    value={profile[name]}
                    onChange={handleChange}
                    className="ud-input"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="ud-profile-view">
              {[
                { label: "Full Name", value: profile.fullName || user.username, icon: "👤" },
                { label: "Email",     value: profile.email,                     icon: "✉️" },
                { label: "Phone",     value: profile.phone,                     icon: "📞" },
                { label: "Place",     value: profile.place,                     icon: "📍" },
              ].map(({ label, value, icon }) => (
                <div className="ud-profile-row" key={label}>
                  <span className="ud-row-icon">{icon}</span>
                  <div>
                    <div className="ud-row-label">{label}</div>
                    <div className="ud-row-value">{value || "Not specified"}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT — History */}
        <div className="ud-card">
          <div className="ud-card-header">
            <h2>History</h2>
            <span className="ud-badge">{bookings.length}</span>
          </div>

          <div className="ud-requests">
            {bookings.length === 0 ? (
              <div className="ud-empty">
                <span className="ud-empty-icon">📋</span>
                <p>No history yet.</p>
                <small>Browse listings to book a lawyer.</small>
              </div>
            ) : (
              historyGroups.map(({ label, statuses, color }) => {
                const group = bookings.filter(b =>
                  statuses.includes((b.status || "").toLowerCase())
                );
                return (
                  <div key={label} className="ud-history-group">
                    <div className="ud-history-group-title" style={{ color }}>
                      {label}
                      <span className="ud-badge" style={{ background: color + "22", color, marginLeft: "8px" }}>
                        {group.length}
                      </span>
                    </div>

                    {group.length === 0 ? (
                      <p className="ud-history-empty">None</p>
                    ) : (
                      group.map((b, i) => (
                        <div className="ud-request-item" key={b.id || i}>
                          <div className="ud-request-service">{b.serviceCategory}</div>
                          <div className="ud-request-meta">
                            with <strong>{b.lawyerName || b.selectedLawyer?.name || "—"}</strong>
                          </div>
                          <div className="ud-request-footer">
                            <span>{b.scheduledDate}</span>
                            <span className={`ud-status ud-status-${(b.status || "pending").toLowerCase()}`}>
                              {b.status || "Pending"}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
