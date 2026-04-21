const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  clientName: {
    type: String,
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  lawyerName: {
    type: String
  },
  lawyerId: {
    type: String,
    required: true // We are keeping the static string names if they don't map perfectly to real ObjectIds yet, but it's okay, we can just use the lawyer's string name or simulated ID. Let's make it a string instead of ObjectId for resilience.
  },
  serviceCategory: {
    type: String
  },
  scheduledDate: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ["pending", "accepted", "rejected", "completed"],
    default: "pending"
  },
  notes: {
    type: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model("Booking", bookingSchema);
