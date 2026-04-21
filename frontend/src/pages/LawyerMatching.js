import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./LawyerMatching.css";

/* ---------- LAWYER DATA ---------- */
const lawyerDirectory = {
  "Contract Drafting": [
    { id: 1, name: "Aarav Sharma", specialization: "Contract Drafting", cases: 120, price: 2000, email: "aarav@gmail.com", rating: 4.8, location: "Bangalore" },
    { id: 2, name: "Rohan Mehta", specialization: "Business Contracts", cases: 95, price: 1800, email: "rohan@gmail.com", rating: 4.6, location: "Mumbai" },
    { id: 3, name: "Ananya Iyer", specialization: "Corporate Agreements", cases: 110, price: 2100, email: "ananya@gmail.com", rating: 4.7, location: "Bangalore" },
    { id: 4, name: "General Lawyer", specialization: "Multi-field Support", cases: 80, price: 1200, email: "general@gmail.com", rating: 4.3, location: "Delhi" },
    { id: 5, name: "Sneha Joshi", specialization: "Corporate & M&A Contracts", cases: 120, price: 1600, email: "sneha@gmail.com", rating: 4.5, location: "Pune" },
  ],

  "Legal Consultation": [
    { id: 6, name: "Priya Nair", specialization: "General Legal Advice", cases: 140, price: 1500, email: "priya@gmail.com", rating: 4.7, location: "Bangalore" },
    { id: 7, name: "Rahul Verma", specialization: "Civil Law", cases: 160, price: 1700, email: "rahul@gmail.com", rating: 4.6, location: "Delhi" },
    { id: 8, name: "Vidith Patil", specialization: "Family Law", cases: 90, price: 1200, email: "general@gmail.com", rating: 4.3, location: "Mumbai" }
  ],

  "Property Agreement Review": [
    { id: 9, name: "Suresh Kumar", specialization: "Property Law", cases: 90, price: 1700, email: "suresh@gmail.com", rating: 4.6, location: "Hyderabad" },
    { id: 10, name: "Deepika Rao", specialization: "Real Estate Law", cases: 110, price: 1800, email: "deepika@gmail.com", rating: 4.7, location: "Chennai" },
    { id: 11, name: "Nikhil Jain", specialization: "Land Disputes", cases: 130, price: 2000, email: "nikhil@gmail.com", rating: 4.8, location: "Delhi" },
    { id: 12, name: "General Lawyer", specialization: "Multi-field Support", cases: 70, price: 1200, email: "general@gmail.com", rating: 4.2, location: "Pune" }
  ],

  "Trademark Registration": [
    { id: 13, name: "Anita Kapoor", specialization: "Intellectual Property", cases: 140, price: 2100, email: "anita@gmail.com", rating: 4.8, location: "Mumbai" },
    { id: 14, name: "George Patel", specialization: "Trademark Specialist", cases: 100, price: 1900, email: "george@gmail.com", rating: 4.6, location: "Ahmedabad" },
    { id: 15, name: "General Lawyer", specialization: "Multi-field Support", cases: 75, price: 1200, email: "general@gmail.com", rating: 4.2, location: "Bangalore" }
  ],

  "Legal Notice Drafting": [
    { id: 16, name: "Meera Kulkarni", specialization: "Legal Notices", cases: 115, price: 1600, email: "meera@gmail.com", rating: 4.5, location: "Pune" },
    { id: 17, name: "Amit Agarwal", specialization: "Dispute Notices", cases: 130, price: 1700, email: "amit@gmail.com", rating: 4.6, location: "Delhi" },
    { id: 18, name: "General Lawyer", specialization: "Multi-field Support", cases: 60, price: 1200, email: "general@gmail.com", rating: 4.1, location: "Hyderabad" }
  ],

  "Startup Compliance": [
    { id: 19, name: "Sonia Iyer", specialization: "Startup Legalities", cases: 90, price: 2000, email: "sonia@gmail.com", rating: 4.7, location: "Bangalore" },
    { id: 20, name: "Karan Desai", specialization: "Company Compliance", cases: 110, price: 2200, email: "karan@gmail.com", rating: 4.8, location: "Mumbai" },
    { id: 21, name: "General Lawyer", specialization: "Multi-field Support", cases: 65, price: 1200, email: "general@gmail.com", rating: 4.2, location: "Delhi" }
  ],

  "Cyber Crime Assistance": [
    { id: 22, name: "Rajeev Sharma", specialization: "Cyber Law", cases: 130, price: 2200, email: "rajeev@gmail.com", rating: 4.8, location: "Delhi" },
    { id: 23, name: "Nisha Verma", specialization: "Online Harassment", cases: 105, price: 1800, email: "nisha@gmail.com", rating: 4.6, location: "Bangalore" },
    { id: 24, name: "General Lawyer", specialization: "Multi-field Support", cases: 70, price: 1200, email: "general@gmail.com", rating: 4.3, location: "Pune" }
  ],

  "Family & Divorce Consultation": [
    { id: 25, name: "Sneha Malhotra", specialization: "Divorce Law", cases: 120, price: 1800, email: "sneha@gmail.com", rating: 4.7, location: "Delhi" },
    { id: 26, name: "Carol Davis", specialization: "Family Law", cases: 100, price: 1700, email: "carol@gmail.com", rating: 4.6, location: "Mumbai" },
    { id: 27, name: "General Lawyer", specialization: "Multi-field Support", cases: 85, price: 1200, email: "general@gmail.com", rating: 4.2, location: "Chennai" }
  ],

  "Other": [
    { id: 99, name: "General Lawyer", specialization: "Multi-field Support", cases: 80, price: 1200, email: "general@gmail.com", rating: 4.3, location: "Bangalore" }
  ]
};

const LawyerMatching = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const serviceCategory = location.state?.serviceCategory || "Other";

  const [selectedLawyer, setSelectedLawyer] = useState(null);
  const [scheduledDate, setScheduledDate] = useState("");
  const [selectedDateOnly, setSelectedDateOnly] = useState(new Date().toISOString().split('T')[0]);
  const [sortOption, setSortOption] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [uploadFile, setUploadFile] = useState(null);
  const [verifiedEmails, setVerifiedEmails] = useState([]);

  // Fetch verified lawyer usernames once on mount
  useEffect(() => {
    fetch("http://localhost:5001/api/verification/verified-usernames")
      .then(r => r.json())
      .then(d => setVerifiedEmails(d.verifiedUsernames || []))
      .catch(() => {});
  }, []);

  let availableLawyers =
    lawyerDirectory[serviceCategory] || lawyerDirectory["Other"];

  /* ---------- FILTER BY CITY ---------- */
  if (cityFilter) {
    availableLawyers = availableLawyers.filter(
      (lawyer) => lawyer.location === cityFilter
    );
  }

  /* ---------- SORTING ---------- */
  if (sortOption === "rating") {
    availableLawyers = [...availableLawyers].sort((a, b) => b.rating - a.rating);
  } else if (sortOption === "priceLow") {
    availableLawyers = [...availableLawyers].sort((a, b) => a.price - b.price);
  } else if (sortOption === "priceHigh") {
    availableLawyers = [...availableLawyers].sort((a, b) => b.price - a.price);
  }

  const [availabilities, setAvailabilities] = useState({});

  useEffect(() => {
    const fetchAvailabilities = async () => {
      const newAvail = {};
      for (const lawyer of availableLawyers) {
        try {
          const res = await fetch(`http://localhost:5001/api/bookings/availability/${lawyer.id}`);
          const blocks = await res.json();
          newAvail[lawyer.id] = blocks;
        } catch(e) {}
      }
      setAvailabilities(newAvail);
    };
    fetchAvailabilities();
  }, [serviceCategory, cityFilter, sortOption]);

  const handleBooking = async (lawyer) => {
    if (!scheduledDate) {
      alert("Please select time slot");
      return;
    }

    const token = localStorage.getItem("token");
    let user = null;
    try {
      user = JSON.parse(localStorage.getItem("user"));
    } catch(e){}

    if (!token || !user) {
      alert("You must be logged in to book an appointment.");
      navigate("/login");
      return;
    }

    const confirmBooking = window.confirm(
      `Do you want to request booking with ${lawyer.name} at ${scheduledDate}?`
    );

    if (!confirmBooking) return;

    let documentId = null;

    // Trigger document upload if a file was selected BEFORE creating the booking
    if (uploadFile) {
      try {
        const formData = new FormData();
        formData.append("file", uploadFile);
        formData.append("owner", user.username || "Client");
        
        const uploadRes = await fetch("http://localhost:5001/api/documents/upload", {
          method: "POST",
          body: formData,
        });
        const uploadData = await uploadRes.json();
        if (uploadData.document) {
          documentId = `${uploadData.document.filename} (id:${uploadData.document.fileId})`;
        }
      } catch(err) {
        console.error("Doc upload failed:", err);
      }
    }

    try {
      const res = await fetch("http://localhost:5001/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-auth-token": token,
        },
        body: JSON.stringify({
          lawyerId: lawyer.id.toString(),
          lawyerName: lawyer.name,
          scheduledDate: scheduledDate,
          serviceCategory,
          notes: documentId ? `Attached Document: ${documentId}` : "Booking request",
          clientName: user.username || "Client",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.msg || "Failed to book");
        return;
      }

      alert("Booking Request Sent! Status: Pending Approval. The lawyer will review your request.");
      
      // Update local availability
      setAvailabilities(prev => ({
        ...prev,
        [lawyer.id]: [...(prev[lawyer.id] || []), scheduledDate]
      }));
      setScheduledDate("");
      setUploadFile(null); // reset file upload on success
      
    } catch (e) {
      alert("Server error occurred.");
    }
  };

  return (
    <div className="lawyer-page">
      <h2 className="page-title">Select Lawyer & Schedule</h2>
      <p className="service-text">Service: {serviceCategory}</p>

      {/* SORT + FILTER BAR */}
      <div className="sort-bar">
        <label>Sort By:</label>

        <select
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
        >
          <option value="">Default</option>
          <option value="rating">Rating (High to Low)</option>
          <option value="priceLow">Price (Low to High)</option>
          <option value="priceHigh">Price (High to Low)</option>
        </select>

        {/* ✅ CITY FILTER */}
        <select
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
        >
          <option value="">All Cities</option>
          <option value="Bangalore">Bangalore</option>
          <option value="Mumbai">Mumbai</option>
          <option value="Delhi">Delhi</option>
          <option value="Chennai">Chennai</option>
          <option value="Hyderabad">Hyderabad</option>
          <option value="Pune">Pune</option>
        </select>
      </div>

      {/* LAWYER GRID */}
      <div className="lawyer-grid">
        {availableLawyers.map((lawyer) => (
          <div key={lawyer.id} className="lawyer-card">

            <div className="lawyer-header">
              <h3 style={{ display: "flex", alignItems: "center", gap: 8, margin: 0 }}>
                {lawyer.name}
                {verifiedEmails.includes(lawyer.email) && (
                  <span style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    background: "linear-gradient(135deg, #22c55e22, #16a34a22)",
                    border: "1px solid #22c55e55",
                    color: "#22c55e",
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "2px 8px",
                    borderRadius: 20,
                    whiteSpace: "nowrap"
                  }}>
                    ✔ Verified
                  </span>
                )}
              </h3>
              <span className="price-tag">₹{lawyer.price}</span>
            </div>

            <div className="rating">⭐ {lawyer.rating}</div>

            <div className="lawyer-details">
              <p><strong>Specialization:</strong> {lawyer.specialization}</p>
              <p><strong>Cases handled:</strong> {lawyer.cases}</p>
              <p><strong>Email:</strong> {lawyer.email}</p>
              <p><strong>Location:</strong> {lawyer.location}</p>
            </div>

            {/* ✅ TIME SLOTS (REPLACED DATETIME) */}
            <div className="schedule-box">
              <label>Select Date:</label>
              <input 
                type="date" 
                value={selectedDateOnly} 
                onChange={(e) => {
                  setSelectedDateOnly(e.target.value);
                  setScheduledDate(""); // reset slot selection when date changes
                }} 
                min={new Date().toISOString().split('T')[0]} // forbid past dates
                style={{ width: "100%", padding: "8px", borderRadius: "5px", border: "1px solid #ccc", marginBottom: "15px", background: "rgba(255,255,255,0.06)", color: "#fff" }}
              />

              <label>Select Time Slot:</label>
              <div className="time-slots">
                {["10:00 AM", "1:00 PM", "4:00 PM", "7:00 PM"].map((slot) => {
                  const combinedDateTime = `${selectedDateOnly} ${slot}`;
                  const isOccupied = availabilities[lawyer.id]?.includes(combinedDateTime);
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={isOccupied || !selectedDateOnly}
                      className={`slot-btn ${
                        selectedLawyer?.id === lawyer.id && scheduledDate === combinedDateTime
                          ? "active"
                          : ""
                      } ${isOccupied ? "occupied" : ""}`}
                      onClick={() => {
                        setSelectedLawyer(lawyer);
                        setScheduledDate(combinedDateTime);
                      }}
                    >
                      {isOccupied ? `❌ ${slot} (Occupied)` : `✅ ${slot}`}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="upload-box" style={{ marginTop: '15px' }}>
              <label>Attach Optional Document:</label>
              <input 
                type="file" 
                onChange={(e) => setUploadFile(e.target.files[0])} 
                style={{ display: 'block', marginTop: '5px', fontSize: '14px', width: '100%' }} 
              />
            </div>

            <button
              className="btn-book"
              onClick={() => handleBooking(lawyer)}
            >
              Book This Lawyer
            </button>

          </div>
        ))}
      </div>
    </div>
  );
};

export default LawyerMatching;