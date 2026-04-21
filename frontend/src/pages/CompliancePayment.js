import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./CompliancePayment.css";

const CompliancePayment = ({ onNext }) => {
  const location = useLocation();
  const lawyerSelectionData = location.state?.bookingData;
  const [paymentInfo, setPaymentInfo] = useState({
    cardNumber: "",
    expiry: "",
    cvv: "",
  });
  const [complianceChecked, setComplianceChecked] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
  let { name, value } = e.target;

  // Card number formatting
  if (name === "cardNumber") {
    value = value
      .replace(/\D/g, "")
      .replace(/(.{4})/g, "$1 ")
      .trim()
      .slice(0, 19);
  }

  // Expiry date formatting + month validation
  if (name === "expiry") {
    value = value.replace(/\D/g, "");

    if (value.length > 4) value = value.slice(0, 4);

    if (value.length >= 2) {
      let month = value.slice(0, 2);

      if (parseInt(month) > 12) {
        month = "12";
      } else if (parseInt(month) < 1) {
        month = "01";
      }

      value = month + (value.length > 2 ? "/" + value.slice(2) : "");
    }

    if (value.length === 1 && parseInt(value) > 1) {
      value = "0" + value;
    }
  }

  // CVV formatting
  if (name === "cvv") {
    value = value.replace(/\D/g, "").slice(0, 3);
  }

  setPaymentInfo({ ...paymentInfo, [name]: value });
};

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!complianceChecked) {
      setErrorMessage("You must verify compliance.");
      return;
    }
    if (!paymentInfo.cardNumber || !paymentInfo.expiry || !paymentInfo.cvv) {
      setErrorMessage("Please fill all payment fields.");
      return;
    }

    setErrorMessage("");
    if (onNext) onNext();
    navigate("/report", { state: lawyerSelectionData });
  };

  return (
    <div className="compliance-payment-container">
      <h2>Verify Compliance & Debit card Payment</h2>
      {lawyerSelectionData && (
        <p>
          <strong>Selected Lawyer:</strong> {lawyerSelectionData.lawyerName}
          <br />
          <strong>Scheduled Date:</strong> {lawyerSelectionData.scheduledDate}
        </p>
      )}
      <form onSubmit={handleSubmit} className="compliance-payment-form">
        <label>
          <input
            type="checkbox"
            checked={complianceChecked}
            onChange={() => setComplianceChecked(!complianceChecked)}
          />
          I confirm compliance with all legal requirements.
        </label>
        <label>
          Card Number:
          <input
            type="text"
            name="cardNumber"
            value={paymentInfo.cardNumber}
            onChange={handleChange}
            placeholder="xxxx xxxx xxxx xxxx"
          />
        </label>
        <label>
          Expiry Date:
          <input
            type="text"
            name="expiry"
            value={paymentInfo.expiry}
            onChange={handleChange}
            placeholder="MM/YY"
          />
        </label>
        <label>
          CVV:
          <input
            type="password"
            name="cvv"
            value={paymentInfo.cvv}
            onChange={handleChange}
            placeholder="123"
          />
        </label>
        {errorMessage && <p className="error">{errorMessage}</p>}
        <button type="submit" className="submit-btn">Submit Payment</button>
      </form>
    </div>
  );
};

export default CompliancePayment;
