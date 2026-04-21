import React from "react";
import { useLocation } from "react-router-dom";

const Report = () => {
  const location = useLocation();
  const reportData = location.state;

  if (!reportData) {
    return (
      <p style={{ color: "#e5e7eb", textAlign: "center" }}>
        No report available. Please complete the service process first.
      </p>
    );
  }

  const {
    clientName,
    serviceCategory,
    lawyerName,
    scheduledDate,
    status,
    notes,
  } = reportData;

  return (
    <div style={{
      maxWidth: "500px",
      margin: "4rem auto",
      padding: "2rem",
      backgroundColor: "#1e1e1e",
      borderRadius: "12px",
      boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      color: "#e5e7eb",
      borderTop: "6px solid #4a90e2",
      textAlign: "center"
    }}>
      <div style={{ marginBottom: "2rem" }}>
        <h2 style={{ color: "#ffffff", margin: "0 0 10px 0", fontSize: "28px" }}>Service Report</h2>
        <p style={{ color: "#9ca3af", margin: 0 }}>Thank you for trusting Legal Marketplace</p>
      </div>

      <div style={{ textAlign: "left", background: "#2a2a2a", padding: "1.5rem", borderRadius: "8px" }}>
        <p style={{ margin: "10px 0", borderBottom: "1px solid #444", paddingBottom: "10px" }}>
          <strong style={{ color: "#93c5fd", display: "inline-block", width: "120px" }}>Client:</strong> {clientName}
        </p>
        <p style={{ margin: "10px 0", borderBottom: "1px solid #444", paddingBottom: "10px" }}>
          <strong style={{ color: "#93c5fd", display: "inline-block", width: "120px" }}>Service:</strong> {serviceCategory}
        </p>
        <p style={{ margin: "10px 0", borderBottom: "1px solid #444", paddingBottom: "10px" }}>
          <strong style={{ color: "#93c5fd", display: "inline-block", width: "120px" }}>Lawyer:</strong> {lawyerName}
        </p>
        <p style={{ margin: "10px 0", borderBottom: "1px solid #444", paddingBottom: "10px" }}>
          <strong style={{ color: "#93c5fd", display: "inline-block", width: "120px" }}>Scheduled Slot:</strong> {scheduledDate}
        </p>
        <p style={{ margin: "10px 0", borderBottom: "1px solid #444", paddingBottom: "10px" }}>
          <strong style={{ color: "#93c5fd", display: "inline-block", width: "120px" }}>Status:</strong> 
          <span style={{ color: "#4ade80", fontWeight: "bold", marginLeft: "5px" }}>{status}</span>
        </p>
        <p style={{ margin: "10px 0" }}>
          <strong style={{ color: "#93c5fd", display: "block", marginBottom: "5px" }}>Notes:</strong> 
          <span style={{ color: "#d1d5db" }}>{notes}</span>
        </p>
      </div>

      <button
        onClick={() => {
          const content = `
Service Report
=============================
Client: ${clientName}
Service: ${serviceCategory}
Lawyer: ${lawyerName}
Scheduled Slot: ${scheduledDate}
Status: ${status}
Notes: ${notes}
=============================
          `;
          const blob = new Blob([content], { type: "text/plain" });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "legal_service_report.txt";
          a.click();
          window.URL.revokeObjectURL(url);
        }}
        style={{
          marginTop: "2rem",
          padding: "1rem 2rem",
          fontWeight: "bold",
          fontSize: "16px",
          backgroundColor: "#4a90e2",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
          width: "100%",
          transition: "background 0.3s"
        }}
        onMouseOver={(e) => e.target.style.background = "#357abd"}
        onMouseOut={(e) => e.target.style.background = "#4a90e2"}
      >
        Download Report
      </button>
    </div>
  );
};

export default Report;