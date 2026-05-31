const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    fname:       { type: String, required: true },
    lname:       { type: String, required: true },
    email:       { type: String, required: true, unique: true },
    password:    { type: String, default: null },            // null for Google-only accounts
    googleId:    { type: String, default: null, sparse: true, unique: true }, // Google OAuth ID
    role:        { type: String, enum: ["candidate", "recruiter", "admin"], default: "candidate" },
    dob:         { type: Date, default: null },
    about:       { type: String, default: "" },
    skills:      { type: [String], default: [] },
    avatarColor: { type: String, default: "#006397" },
    avatarImage: { type: String, default: null },

    // ── Recruiter / Company Profile ──────────────────────
    company:            { type: String, default: "" },
    isApproved:         { type: Boolean, default: false },
    rejectionReason:    { type: String, default: "" },

    // Company branding
    companyLogo:        { type: String, default: null },   // file path or URL
    companyBanner:      { type: String, default: null },   // file path or URL
    companyAbout:       { type: String, default: "" },
    companySector:      { type: String, default: "" },
    companySize:        {
      type: String,
      enum: ["1-10", "11-50", "51-200", "201-500", "500+"],
      default: "1-10",
    },
    companyWilaya:      { type: String, default: "" },
    companyCity:        { type: String, default: "" },
    companyWebsite:     { type: String, default: "" },
    companyCoordinates: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },

    // ── Candidate ────────────────────────────────────────
    savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Job" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);

