// backend/Server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/legal_services")
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB connection error:", err));

// --- Ensure uploads folder exists (for verification ID uploads) ---
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// ------------------
// Mount specific routes
// ------------------
const authRoutes = require("./routes/auth");
const bookingsRoutes = require("./routes/bookings");

const multer = require("multer");
const upload = multer({ dest: "uploads/" });

app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingsRoutes); // NEW BOOKINGS ROUTER

const requireRole = require("./middleware/roleCheck");
let globalDocuments = [];

// Mock documents upload (keeps existing behavior)
app.post("/api/documents/upload", upload.single("file"), (req, res) => {
  const owner = req.body.owner || "unknown";
  const filename = req.file ? req.file.originalname : (req.body.filename || "Untitled");
  const newDoc = { id: Date.now(), filename, fileId: req.file ? req.file.filename : null, owner, lawyerId: req.headers["x-user-id"] || "lawyer1", uploaded: new Date().toISOString() };
  globalDocuments.unshift(newDoc);
  res.json({ message: "Document uploaded", document: newDoc });
});

app.get("/api/lawyer/documents", requireRole("lawyer"), (req, res) => {
  const uid = req.headers["x-user-id"] || "lawyer1";
  res.json(globalDocuments.filter(d => d.lawyerId === uid));
});

app.delete("/api/lawyer/documents/:id", requireRole("lawyer"), (req, res) => {
  const id = parseInt(req.params.id);
  globalDocuments = globalDocuments.filter(d => d.id !== id);
  res.json({ success: true });
});

// Mount lawyer routes (keep your existing file at backend/routes/lawyer.js)
try {
  const lawyerRoutes = require("./routes/lawyer");
  app.use("/api/lawyer", lawyerRoutes);
} catch (err) {
  console.warn("Warning: ./routes/lawyer not found or failed to load. Skipping lawyer routes.");
}

// mount verification routes (ensure backend/routes/verification.js exists)
try {
  const verificationRoutes = require("./routes/verification");
  app.use("/api/verification", verificationRoutes);
} catch (err) {
  console.warn("Warning: ./routes/verification not found or failed to load. Skipping verification routes.");
}

// Serve uploaded files so frontend can preview IDs: http://localhost:5000/uploads/<filename>
app.use("/uploads", express.static(uploadsDir));

// ------------------
// Start server
// ------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Backend running on http://localhost:${PORT}`));
