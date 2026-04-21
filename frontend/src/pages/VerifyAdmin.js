// frontend/src/pages/VerifyAdmin.js
import React, { useEffect, useState } from "react";

const API = "http://localhost:5001";

const statusColor = {
  verified: "#22c55e",
  rejected: "#ef4444",
  pending_review: "#f59e0b",
  partial: "#f59e0b",
  incomplete: "#6b7280",
};

export default function VerifyAdmin() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/verification/all`);
      const data = await res.json();
      // data.items is { userId: entry, ... }
      const list = Object.entries(data.items || {}).map(([userId, entry]) => ({
        userId,
        ...entry,
      }));
      setEntries(list);
    } catch (e) {
      console.error("Failed to fetch verifications", e);
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const doAction = async (userId, action) => {
    setActionLoading(`${userId}-${action}`);
    try {
      const res = await fetch(`${API}/api/verification/admin/${userId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-user-role": "admin" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      showToast(data.message || `${action} successful`);
      await fetchAll();
    } catch (e) {
      showToast("Action failed. Check backend.");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>⚖️ Lawyer Verification Panel</h1>
          <p style={styles.subtitle}>Review and approve lawyer ID submissions</p>
        </div>
        <button style={styles.refreshBtn} onClick={fetchAll}>↻ Refresh</button>
      </div>

      {/* TOAST */}
      {toast && <div style={styles.toast}>{toast}</div>}

      {/* STATS */}
      <div style={styles.statsRow}>
        {["pending_review", "verified", "rejected"].map((s) => {
          const count = entries.filter((e) => e.status === s).length;
          const label = s === "pending_review" ? "Pending" : s[0].toUpperCase() + s.slice(1);
          return (
            <div key={s} style={{ ...styles.statCard, borderTop: `3px solid ${statusColor[s]}` }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: statusColor[s] }}>{count}</div>
              <div style={{ color: "#aaa", fontSize: 13, marginTop: 4 }}>{label}</div>
            </div>
          );
        })}
        <div style={{ ...styles.statCard, borderTop: "3px solid #6366f1" }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#6366f1" }}>{entries.length}</div>
          <div style={{ color: "#aaa", fontSize: 13, marginTop: 4 }}>Total</div>
        </div>
      </div>

      {/* CONTENT */}
      {loading ? (
        <div style={styles.emptyBox}>Loading submissions…</div>
      ) : entries.length === 0 ? (
        <div style={styles.emptyBox}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
          No lawyer verification submissions yet.
        </div>
      ) : (
        <div style={styles.cardGrid}>
          {entries.map((entry) => (
            <div key={entry.userId} style={styles.card}>
              {/* Card header */}
              <div style={styles.cardHeader}>
                <div style={styles.avatar}>
                  {entry.userId?.charAt(0)?.toUpperCase() || "L"}
                </div>
                <div>
                  <div style={styles.lawyerName}>{entry.userId}</div>
                  <span style={{ ...styles.statusBadge, background: statusColor[entry.status] + "22", color: statusColor[entry.status], border: `1px solid ${statusColor[entry.status]}44` }}>
                    {entry.status?.replace("_", " ") || "incomplete"}
                  </span>
                </div>
              </div>

              {/* ID Document */}
              <div style={styles.docRow}>
                <span style={styles.docLabel}>📎 ID Document:</span>
                {entry.idFile ? (
                  <a
                    href={`${API}${entry.idFile}`}
                    target="_blank"
                    rel="noreferrer"
                    style={styles.viewBtn}
                  >
                    View Document ↗
                  </a>
                ) : (
                  <span style={{ color: "#666", fontSize: 13 }}>Not uploaded</span>
                )}
              </div>

              {entry.idFileName && (
                <div style={{ fontSize: 12, color: "#888", marginBottom: 12, paddingLeft: 2 }}>
                  File: {entry.idFileName}
                </div>
              )}

              {entry.adminNote && (
                <div style={{ fontSize: 12, color: "#aaa", marginBottom: 12, fontStyle: "italic" }}>
                  Admin note: {entry.adminNote}
                </div>
              )}

              {/* Actions */}
              <div style={styles.actions}>
                {(entry.status === "verified" || entry.status === "rejected") ? (
                  <div style={styles.decisionLocked}>
                    🔒 Decision locked —
                    <span style={{ color: entry.status === "verified" ? "#22c55e" : "#ef4444", fontWeight: 700, marginLeft: 6 }}>
                      {entry.status === "verified" ? "✓ Approved" : "✗ Rejected"}
                    </span>
                    {entry.decidedAt && (
                      <span style={{ color: "#64748b", fontSize: 11, display: "block", marginTop: 4 }}>
                        {new Date(entry.decidedAt).toLocaleString()}
                      </span>
                    )}
                  </div>
                ) : (
                  <>
                    <button
                      style={{ ...styles.actionBtn, background: "#22c55e" }}
                      disabled={actionLoading !== null}
                      onClick={() => doAction(entry.userId, "approve")}
                    >
                      {actionLoading === `${entry.userId}-approve` ? "..." : "✓ Approve"}
                    </button>
                    <button
                      style={{ ...styles.actionBtn, background: "#ef4444" }}
                      disabled={actionLoading !== null}
                      onClick={() => doAction(entry.userId, "reject")}
                    >
                      {actionLoading === `${entry.userId}-reject` ? "..." : "✗ Reject"}
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* HISTORY TABLE */}
      {(() => {
        const decided = entries.filter(e => e.status === "verified" || e.status === "rejected");
        if (decided.length === 0) return null;
        return (
          <div style={{ marginTop: 40 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: "#f1f5f9", marginBottom: 16, borderBottom: "1px solid #2d3148", paddingBottom: 10 }}>
              📋 Decision History
            </h2>
            <div style={{ background: "#1e2130", borderRadius: 14, overflow: "hidden", border: "1px solid #2d3148" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "#262a40" }}>
                    {["Lawyer ID", "Decision", "Date & Time", "Admin Note"].map(h => (
                      <th key={h} style={{ padding: "12px 16px", textAlign: "left", color: "#94a3b8", fontWeight: 600, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {decided.map((e, i) => (
                    <tr key={e.userId} style={{ borderTop: "1px solid #2d3148", background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.02)" }}>
                      <td style={{ padding: "12px 16px", color: "#cbd5e1", fontFamily: "monospace", fontSize: 12 }}>{e.userId}</td>
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{
                          padding: "3px 10px", borderRadius: 20, fontWeight: 700, fontSize: 12,
                          background: e.status === "verified" ? "#22c55e22" : "#ef444422",
                          color: e.status === "verified" ? "#22c55e" : "#ef4444",
                          border: `1px solid ${e.status === "verified" ? "#22c55e44" : "#ef444444"}`
                        }}>
                          {e.status === "verified" ? "✓ Approved" : "✗ Rejected"}
                        </span>
                      </td>
                      <td style={{ padding: "12px 16px", color: "#94a3b8" }}>
                        {e.decidedAt ? new Date(e.decidedAt).toLocaleString() : "—"}
                      </td>
                      <td style={{ padding: "12px 16px", color: "#64748b", fontStyle: "italic" }}>{e.adminNote || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#0f1117",
    padding: "32px 24px",
    fontFamily: "'Inter', sans-serif",
    color: "#e2e8f0",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 28,
  },
  title: {
    fontSize: 26,
    fontWeight: 800,
    margin: 0,
    color: "#f1f5f9",
  },
  subtitle: {
    margin: "6px 0 0",
    color: "#94a3b8",
    fontSize: 14,
  },
  refreshBtn: {
    padding: "9px 18px",
    background: "rgba(99,102,241,0.15)",
    border: "1px solid rgba(99,102,241,0.4)",
    borderRadius: 8,
    color: "#818cf8",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: 14,
  },
  toast: {
    background: "#334155",
    color: "#e2e8f0",
    padding: "12px 20px",
    borderRadius: 10,
    marginBottom: 20,
    fontSize: 14,
    borderLeft: "4px solid #6366f1",
  },
  statsRow: {
    display: "flex",
    gap: 16,
    marginBottom: 28,
    flexWrap: "wrap",
  },
  statCard: {
    flex: 1,
    minWidth: 120,
    background: "#1e2130",
    borderRadius: 12,
    padding: "16px 20px",
    textAlign: "center",
  },
  emptyBox: {
    textAlign: "center",
    padding: "60px 20px",
    color: "#64748b",
    fontSize: 15,
    background: "#1e2130",
    borderRadius: 16,
  },
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: 20,
  },
  card: {
    background: "#1e2130",
    border: "1px solid #2d3148",
    borderRadius: 16,
    padding: 20,
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    marginBottom: 16,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: "50%",
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 800,
    fontSize: 18,
    color: "#fff",
    flexShrink: 0,
  },
  lawyerName: {
    fontWeight: 700,
    fontSize: 15,
    color: "#f1f5f9",
    marginBottom: 4,
  },
  statusBadge: {
    display: "inline-block",
    padding: "2px 10px",
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 700,
    textTransform: "capitalize",
  },
  docRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
    padding: "10px 12px",
    background: "rgba(99,102,241,0.07)",
    borderRadius: 8,
    border: "1px solid rgba(99,102,241,0.2)",
  },
  docLabel: {
    fontWeight: 600,
    fontSize: 13,
    color: "#cbd5e1",
    whiteSpace: "nowrap",
  },
  viewBtn: {
    padding: "4px 12px",
    background: "#6366f1",
    color: "#fff",
    borderRadius: 6,
    textDecoration: "none",
    fontWeight: 700,
    fontSize: 12,
    whiteSpace: "nowrap",
  },
  actions: {
    display: "flex",
    gap: 10,
    marginTop: 4,
  },
  decisionLocked: {
    width: "100%",
    padding: "10px 14px",
    background: "rgba(255,255,255,0.04)",
    border: "1px solid #2d3148",
    borderRadius: 8,
    fontSize: 13,
    color: "#cbd5e1",
    textAlign: "center",
  },
  actionBtn: {
    flex: 1,
    padding: "9px",
    border: "none",
    borderRadius: 8,
    color: "#fff",
    fontWeight: 700,
    fontSize: 13,
    cursor: "pointer",
    transition: "opacity 0.2s",
  },
};
