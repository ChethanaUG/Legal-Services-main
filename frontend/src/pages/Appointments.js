import React, { useEffect, useState } from "react";
import "../styles/LawyerAppointments.css"; // <-- ensure this path matches where you put the css

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState("");

  const API_ROOT = "http://localhost:5001"; // explicit backend root

  const token = localStorage.getItem("token") || "";
  let user = null;
  try { user = JSON.parse(localStorage.getItem("user")); } catch(e){}

  const defaultHeaders = {
    "Content-Type": "application/json",
    "x-auth-token": token,
  };

  // sample fallback data (used if backend fetch fails)
  const sampleData = [
    {
      id: 1,
      lawyerId: "lawyer1",
      client: "Alice",
      datetime: new Date().toISOString(),
      status: "pending",
      notes: "Discuss contract terms",
      service: "Contract Drafting"
    },
    {
      id: 2,
      lawyerId: "lawyer1",
      client: "Bob",
      datetime: new Date(Date.now() + 86400000).toISOString(),
      status: "accepted",
      notes: "Initial consultation",
      service: "Legal Consultation"
    },
    {
      id: 3,
      lawyerId: "lawyer1",
      client: "Deepika Jassi",
      datetime: new Date(Date.now() + 86400000).toISOString(),
      status: "accepted",
      notes: "Initial consultation",
      service: "Property Agreement Review"
    },
  ];

  useEffect(() => {
    fetchAppointments();

    // Light polling: refresh every 5 seconds so new appointments (created by users) appear
    const interval = setInterval(() => {
      fetchAppointments();
    }, 5000);

    return () => clearInterval(interval);
    // eslint-disable-next-line
  }, []);

  const fetchAppointments = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_ROOT}/api/bookings/lawyer/${user?.id || "lawyer"}`, {
        headers: defaultHeaders,
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`HTTP ${res.status} ${txt}`);
      }
      const data = await res.json();
      setAppointments(data);
    } catch (err) {
      console.error("fetchAppointments error:", err);
      setError("Could not load appointments. Check backend or network.");
      // fallback to sample so UI isn't empty
      setAppointments(sampleData);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    setActionLoading(id);
    setError("");
    try {
      const res = await fetch(
        `${API_ROOT}/api/bookings/${id}/status`,
        {
          method: "POST",
          headers: defaultHeaders,
          body: JSON.stringify({ status }),
        }
      );
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`HTTP ${res.status} ${txt}`);
      }
      const json = await res.json();
      // backend returns updated appointment in json.appointment (as sample server does)
      const updated = json.appointment || { id, status };
      setAppointments((prev) => prev.map((a) => (a.id === id ? updated : a)));
    } catch (err) {
      console.error("updateStatus error:", err);
      setError("Action failed. See console for details.");
      // optimistic local update fallback:
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      );
    } finally {
      setActionLoading(null);
    }
  };

  const openDetails = (appt) => {
    setSelected(appt);
    setRescheduleDate("");
  };

  const closeDetails = () => {
    setSelected(null);
  };

  const submitReschedule = async () => {
    if (!rescheduleDate) return;
    const id = selected.id;
    try {
      // attempt POST to backend
      await fetch(`${API_ROOT}/api/bookings/${id}/status`, {
        method: "POST",
        headers: defaultHeaders,
        body: JSON.stringify({ status: "accepted", rescheduleTo: rescheduleDate }),
      });
    } catch (err) {
      console.warn("reschedule backend error (ignored):", err);
    }
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, datetime: new Date(rescheduleDate).toISOString(), status: "accepted" } : a
      )
    );
    closeDetails();
  };

  // filtered + searched results
  const filtered = appointments.filter((a) => {
    if (!a) return false;
    if (filter !== "all" && a.status !== filter) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      String(a.id).includes(q) ||
      (a.client && a.client.toLowerCase().includes(q)) ||
      (a.notes && a.notes.toLowerCase().includes(q)) ||
      (a.service && a.service.toLowerCase().includes(q))
    );
  });

  return (
    <div className="appointments-page">
      <div className="appointments-header">
        <h2>My Appointments</h2>
        <p className="muted">Manage client meetings and requests. Accept, reject or mark complete.</p>

        <div className="top-controls">
          <div className="filters">
            {["all", "pending", "accepted", "completed", "rejected"].map((f) => (
              <button
                key={f}
                className={`chip ${filter === f ? "active" : ""}`}
                onClick={() => setFilter(f)}
              >
                {f === "all" ? "All" : f[0].toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <div className="search">
            <input
              placeholder="Search by client, service or id..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {error && <div className="error-banner">{error}</div>}
      </div>

      {loading ? (
        <div className="loader">Loading appointments…</div>
      ) : filtered.length === 0 ? (
        <div className="empty">No appointments match your criteria.</div>
      ) : (
        <div className="appointments-list">
          {filtered.map((a) => (
            <div key={a.id} className={`appointment-card ${a.status}`}>
              <div className="ap-left">
                <div className="ap-client">{a.client || "Client"}</div>
                <div className="ap-service">Service: {a.service || "—"}</div>
                <div className="ap-datetime">{a.datetime}</div>
                <div className="ap-meta">Request ID: {a.id}</div>
                {a.notes && (() => {
                  const match = a.notes.match(/\(id:([^)]+)\)/);
                  const fileId = match ? match[1] : null;
                  const label = a.notes.replace(/\s*\(id:[^)]+\)/, "");
                  return (
                    <div className="ap-notes">
                      {label}
                      {fileId && fileId !== "null" && (
                        <a
                          href={`http://localhost:5001/uploads/${fileId}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{ marginLeft: 8, color: "#7c6dfa", fontWeight: 600, textDecoration: "underline" }}
                        >
                          📎 View Document
                        </a>
                      )}
                    </div>
                  );
                })()}
              </div>

              <div className="ap-right">
                <div className="ap-status">
                  Status: <span className={`status-pill ${a.status}`}>{a.status}</span>
                </div>

                <div className="ap-actions">
                  <button className="btn-secondary" onClick={() => openDetails(a)}>Details</button>

                  {a.status === "pending" && (
                    <>
                      <button
                        className="btn-accept"
                        disabled={actionLoading === a.id}
                        onClick={() => updateStatus(a.id, "accepted")}
                      >
                        {actionLoading === a.id ? "..." : "Accept"}
                      </button>

                      <button
                        className="btn-reject"
                        disabled={actionLoading === a.id}
                        onClick={() => updateStatus(a.id, "rejected")}
                      >
                        {actionLoading === a.id ? "..." : "Reject"}
                      </button>
                    </>
                  )}

                  {a.status === "accepted" && (
                    <button
                      className="btn-complete"
                      disabled={actionLoading === a.id}
                      onClick={() => updateStatus(a.id, "completed")}
                    >
                      {actionLoading === a.id ? "..." : "Mark Complete"}
                    </button>
                  )}

                  {["rejected", "completed"].includes(a.status) && <div className="muted">{a.status}</div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* details modal */}
      {selected && (
        <div className="modal-backdrop" onClick={closeDetails}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Appointment Details</h3>
            <p><b>Client:</b> {selected.client}</p>
            <p><b>Service:</b> {selected.service || "—"}</p>
            <p><b>Date & Time:</b> {selected.datetime}</p>
            {(() => {
              const notes = selected.notes || "";
              const match = notes.match(/\(id:([^)]+)\)/);
              const fileId = match ? match[1] : null;
              const docName = notes.replace(/\s*\(id:[^)]+\)/, "").replace("Attached Document: ", "").trim();
              const hasDoc = fileId && fileId !== "null";
              return (
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8, padding: "10px 14px", background: "rgba(124,109,250,0.10)", borderRadius: 8, border: "1px solid rgba(124,109,250,0.25)" }}>
                  <span style={{ fontWeight: 700 }}>📎 Attached Document:</span>
                  {hasDoc ? (
                    <>
                      <span style={{ flex: 1, color: "#ccc", fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {docName || "Document"}
                      </span>
                      <a
                        href={`http://localhost:5001/uploads/${fileId}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{ padding: "5px 14px", background: "#7c6dfa", color: "#fff", borderRadius: 6, fontWeight: 700, textDecoration: "none", fontSize: 13, whiteSpace: "nowrap" }}
                      >
                        View ↗
                      </a>
                    </>
                  ) : (
                    <span style={{ color: "#888", fontSize: 13 }}>None uploaded</span>
                  )}
                </div>
              );
            })()}

            <div className="modal-row">
              <label>Reschedule to:</label>
              <input
                type="datetime-local"
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
              />
            </div>

            <div className="modal-actions">
              <button className="btn" onClick={submitReschedule}>Reschedule & Accept</button>
              <button className="btn btn-outline" onClick={closeDetails}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
