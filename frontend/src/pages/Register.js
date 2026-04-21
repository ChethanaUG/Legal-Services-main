import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Register.css";

function Register() {
  const [form, setForm] = useState({ username: "", password: "", role: "" });
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5001/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      
      if (res.ok) {
        setMessage("Registered successfully! Redirecting...");
        setTimeout(() => navigate("/login"), 1000);
      } else {
        setMessage(data.message || data.msg || "Registration failed");
      }
    } catch (err) {
      console.error(err);
      setMessage("Server connection failed");
    }
  };

  return (
    <div className="register-wrapper">
      <div className="register-card">
        <h2>Create Account</h2>

        <form onSubmit={handleSubmit}>

          <div className="input-group">
            <input
              type="text"
              required
              placeholder=" "
              value={form.username}
              onChange={(e) =>
                setForm({ ...form, username: e.target.value })
              }
            />
            <label>Username</label>
          </div>

          <div className="input-group">
            <input
              type="password"
              required
              placeholder=" "
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
            />
            <label>Password</label>
          </div>

          <div className="input-group">
            <select
              required
              value={form.role}
              onChange={(e) =>
                setForm({ ...form, role: e.target.value })
              }
            >
              <option value="">Select Role</option>
              <option value="user">USER</option>
              <option value="lawyer">LAWYER</option>
            </select>
            
          </div>

          <button className="btn-register" type="submit">
            Register
          </button>
        </form>

        <p className="message">{message}</p>
      </div>
    </div>
  );
}

export default Register;
