// src/App.js
import React, { useState } from "react";
import "./styles.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Chatbot from "./components/Chatbot";
import Home from "./pages/Home";
import Listings from "./pages/Listings";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ServiceRequest from "./pages/ServiceRequest";
import LawyerMatching from "./pages/LawyerMatching";
import CompliancePayment from "./pages/CompliancePayment";
import Report from "./pages/Report";
import LawyerDashboard from "./pages/LawyerDashboard";
import LawyerVerify from "./pages/LawyerVerify";
import VerifyAdmin from "./pages/VerifyAdmin";
import UserDashboard from "./pages/UserDashboard";

// ✅ NEW IMPORTS
import ProtectedRoute from "./components/ProtectedRoute";
import Services from "./pages/Services";
import Appointments from "./pages/Appointments";
import ClientDocs from "./pages/ClientDocs";
import Messages from "./pages/Messages";

function App() {
  const [kycData, setKycData] = useState(null);
  const [serviceData, setServiceData] = useState(null);
  const [lawyerSelectionData, setLawyerSelectionData] = useState(null);
  const [paymentCompleted, setPaymentCompleted] = useState(false);

  const reportData = paymentCompleted
    ? {
        clientName: kycData?.fullname,
        serviceCategory: serviceData?.serviceCategory,
        lawyerName: lawyerSelectionData?.selectedLawyer?.name,
        scheduledDate: lawyerSelectionData?.scheduledDate,
        status: "Service Completed",
        notes: "Thank you for using our legal services.",
      }
    : null;

  return (
    <Router>
      <Navbar />
      <Chatbot />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/listings" element={<Listings />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/service-request"
          element={<ServiceRequest onNext={setServiceData} />}
        />
        <Route path="/lawyer-matching" element={<LawyerMatching />} />
        <Route path="/payment-compliance" element={<CompliancePayment />} />
        <Route path="/report" element={<Report />} />

        {/* ============================= */}
        {/*        USER ROUTE            */}
        {/* ============================= */}
        <Route path="/user" element={<ProtectedRoute roleRequired="user"><UserDashboard /></ProtectedRoute>} />

        {/* ============================= */}
        {/*        LAWYER ROUTES         */}
        {/* ============================= */}
        <Route path="/lawyer" element={<ProtectedRoute roleRequired="lawyer"><LawyerDashboard /></ProtectedRoute>} />
        <Route path="/lawyer/services" element={<ProtectedRoute roleRequired="lawyer"><Services /></ProtectedRoute>} />
        <Route path="/lawyer/appointments" element={<ProtectedRoute roleRequired="lawyer"><Appointments /></ProtectedRoute>} />
        <Route path="/lawyer/documents" element={<ProtectedRoute roleRequired="lawyer"><ClientDocs /></ProtectedRoute>} />
        <Route path="/lawyer/messages" element={<ProtectedRoute roleRequired="lawyer"><Messages /></ProtectedRoute>} />
        <Route path="/lawyer/verify" element={<ProtectedRoute roleRequired="lawyer"><LawyerVerify /></ProtectedRoute>} />
        <Route path="/admin/verifications" element={<ProtectedRoute roleRequired="admin"><VerifyAdmin /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
}

export default App;
