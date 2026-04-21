// backend/routes/verification.js
const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");
const multer = require("multer");

// simple in-memory storage of verification entries for demo
// structure: { [userId]: { status, phoneVerified, barVerified, idFile, barNumber, jurisdiction, notes } }
const store = {};

// ensure uploads folder exists
const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// multer setup for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const safeName = `${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`;
    cb(null, safeName);
  }
});
const upload = multer({ storage });

// helper to ensure an entry
function ensureEntry(userId) {
  if (!store[userId]) {
    store[userId] = {
      status: "incomplete",
      phoneVerified: false,
      barVerified: false,
      idFile: null,
      barNumber: null,
      jurisdiction: null,
      notes: ""
    };
  }
  return store[userId];
}

// GET status: /api/verification/status/:userId
router.get("/status/:userId", (req, res) => {
  const userId = req.params.userId;
  const entry = store[userId] || null;
  res.json({ entry });
});

// POST request OTP (demo) -> returns debug OTP
router.post("/request-otp", (req, res) => {
  const { userId, phone } = req.body || {};
  if (!userId || !phone) return res.status(400).json({ error: "userId and phone required" });

  ensureEntry(userId);
  // demo: generate a 4-digit OTP and save to entry for confirmation
  const otp = String(1000 + Math.floor(Math.random() * 9000));
  store[userId].pendingOtp = otp;
  store[userId].phone = phone;

  // In real app: send SMS via provider (Twilio etc.)
  return res.json({ message: "OTP sent (demo)", debugOtp: otp });
});

// POST confirm OTP
router.post("/confirm-otp", (req, res) => {
  const { userId, otp } = req.body || {};
  if (!userId || !otp) return res.status(400).json({ error: "userId and otp required" });

  const entry = ensureEntry(userId);
  if (entry.pendingOtp && String(entry.pendingOtp) === String(otp)) {
    entry.phoneVerified = true;
    delete entry.pendingOtp;
    // update overall status
    if (entry.phoneVerified && entry.barVerified && entry.idFile) entry.status = "verified";
    else entry.status = "partial";
    return res.json({ message: "Phone verified" });
  } else {
    return res.status(400).json({ error: "Invalid OTP" });
  }
});

// POST upload ID document (multipart/form-data)
router.post("/upload-id", upload.single("file"), (req, res) => {
  const userId = req.body.userId || (req.query && req.query.userId);
  const username = req.body.username || null; // save username so clients can match verified lawyers
  if (!userId) return res.status(400).json({ error: "userId required" });
  if (!req.file) return res.status(400).json({ error: "file required" });

  const entry = ensureEntry(userId);
  entry.idFile = `/uploads/${req.file.filename}`;
  entry.idFileName = req.file.originalname;
  entry.status = "pending_review"; // awaiting admin action
  if (username) entry.username = username;
  return res.json({ message: "ID uploaded successfully. Awaiting admin review.", path: entry.idFile });
});

// For admin: list all verifications
router.get("/all", (req, res) => {
  res.json({ items: store });
});

// POST admin approve or reject a lawyer
router.post("/admin/:userId/verify", (req, res) => {
  const { userId } = req.params;
  const { action } = req.body || {};

  if (!action || !["approve", "reject"].includes(action)) {
    return res.status(400).json({ error: "action must be 'approve' or 'reject'" });
  }

  const entry = ensureEntry(userId);

  // LOCK: once a decision has been made, it cannot be changed
  if (entry.status === "verified" || entry.status === "rejected") {
    return res.status(400).json({
      error: `Decision already made: "${entry.status}". This action is final and cannot be changed.`
    });
  }

  if (action === "approve") {
    entry.status = "verified";
    entry.adminNote = "Approved by admin";
    entry.decidedAt = new Date().toISOString();
  } else {
    entry.status = "rejected";
    entry.adminNote = "Rejected by admin";
    entry.decidedAt = new Date().toISOString();
  }

  return res.json({ message: `Lawyer ${userId} has been ${action}d.`, entry });
});

// GET public list of verified lawyer usernames (used by client-facing pages)
router.get("/verified-usernames", (req, res) => {
  const verifiedUsernames = Object.values(store)
    .filter(e => e.status === "verified" && e.username)
    .map(e => e.username);
  res.json({ verifiedUsernames });
});

module.exports = router;

