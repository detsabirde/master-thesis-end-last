const mongoose = require("mongoose");

const ApplicationSchema = new mongoose.Schema(
  {
    // The candidate who applied
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // The job they applied to
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },

    // The CV they chose to submit
    cv: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CV",
      required: true,
    },

    // Where the application stands
    // default is "pending" when first submitted
    status: {
      type: String,
      enum: ["pending", "reviewed", "accepted", "rejected"],
      default: "pending",
    },

    // AI matching score — will be filled later by the Python/Flask engine
    // null means "not yet evaluated"
    matchingScore: {
      type: Number,
      default: null,
    },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// This prevents a candidate from applying to the same job twice
// MongoDB will reject a duplicate (candidate + job) pair
ApplicationSchema.index({ candidate: 1, job: 1 }, { unique: true });

module.exports = mongoose.model("Application", ApplicationSchema);
