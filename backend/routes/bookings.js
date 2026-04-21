const express = require("express");
const router = express.Router();
const Booking = require("../models/Booking");
const { auth, verifyLawyer } = require("../middleware/auth");

// POST /api/bookings - Client creates a booking request
router.post("/", auth, async (req, res) => {
  try {
    const { lawyerId, lawyerName, scheduledDate, serviceCategory, notes, clientName } = req.body;
    
    // Check for double booking
    const existing = await Booking.findOne({ lawyerId, scheduledDate, status: { $in: ["pending", "accepted"] } });
    if (existing) {
      return res.status(400).json({ msg: "This slot is already occupied." });
    }

    const newBooking = new Booking({
      clientId: req.user.id,
      clientName: clientName || "User",
      lawyerId,
      lawyerName,
      scheduledDate,
      serviceCategory,
      notes,
      status: "pending"
    });

    const saved = await newBooking.save();
    res.json(saved);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// GET /api/bookings/my - Get all bookings made by the logged-in client
router.get("/my", auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ clientId: req.user.id }).sort({ createdAt: -1 });
    const formatted = bookings.map(b => ({
      id: b._id,
      lawyerId: b.lawyerId,
      lawyerName: b.lawyerName,
      serviceCategory: b.serviceCategory,
      scheduledDate: b.scheduledDate,
      status: b.status,
      notes: b.notes,
    }));
    res.json(formatted);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// GET /api/bookings/lawyer/:lawyerId - Get bookings for the logged-in lawyer
router.get("/lawyer/:lawyerId", auth, verifyLawyer, async (req, res) => {
  try {
    // Match bookings where lawyerName equals the logged-in lawyer's username
    const lawyerUsername = req.user.username;

    // Build query: if a lawyerUsername is available, filter by it
    // lawyerName in booking is the display name from the frontend directory
    // We also accept the lawyerId param as a secondary fallback
    const query = lawyerUsername
      ? { lawyerName: { $regex: new RegExp(lawyerUsername, "i") } }
      : { lawyerId: req.params.lawyerId };

    const bookings = await Booking.find(query).sort({ createdAt: -1 });

    const formatted = bookings.map(b => ({
      id: b._id,
      lawyerId: b.lawyerId,
      client: b.clientName || "Client",
      datetime: b.scheduledDate,
      status: b.status,
      notes: b.notes,
      service: b.serviceCategory
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// GET /api/bookings/availability/:lawyerId
router.get("/availability/:lawyerId", async (req, res) => {
  try {
    const bookings = await Booking.find({ lawyerId: req.params.lawyerId, status: { $in: ["pending", "accepted"] } });
    const blockedSlots = bookings.map(b => b.scheduledDate);
    res.json(blockedSlots);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// POST /api/bookings/:id/status - Update booking status
router.post("/:id/status", auth, verifyLawyer, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["pending", "accepted", "rejected", "completed"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ msg: "Invalid status" });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ msg: "Booking not found" });

    booking.status = status;
    await booking.save();

    res.json({ appointment: {
      id: booking._id,
      lawyerId: booking.lawyerId,
      client: booking.clientName || "Client",
      datetime: booking.scheduledDate,
      status: booking.status,
      notes: booking.notes,
      service: booking.serviceCategory
    } });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
