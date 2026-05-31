const mongoose = require("mongoose");

const JobSchema = new mongoose.Schema(
  {
    // ── Core ────────────────────────────────────────────
    title: { type: String, required: true },
    description: { type: String, required: true },
    requiredSkills: { type: [String], default: [] },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // ── Location ─────────────────────────────────────────
    location: {
      wilaya:  { type: String, default: "" },
      city:    { type: String, default: "" },
      address: { type: String, default: "" },
    },
    coordinates: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },

    // ── Job Details ──────────────────────────────────────
    contractType: {
      type: String,
      enum: ["CDI", "CDD", "Freelance", "Internship", "Part-time"],
      default: "CDI",
    },
    sector:     { type: String, default: "" },
    experienceLevel: {
      type: String,
      enum: ["Junior", "Mid", "Senior", "Executive"],
      default: "Mid",
    },
    salaryRange: {
      min:      { type: Number, default: null },
      max:      { type: Number, default: null },
      currency: { type: String, default: "DZD" },
    },
    deadline: { type: Date, default: null },
    views:    { type: Number, default: 0 },

    // ── Admin Approval & Availability ──────────────────────
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    rejectionReason: { type: String, default: "" },
    isOpen: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", JobSchema);