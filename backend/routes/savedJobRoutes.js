const express = require("express");
const router  = express.Router();
const { auth } = require("../middlewares/auth");
const User    = require("../models/User");

// GET /api/saved-jobs
router.get("/", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "savedJobs",
      populate: { path: "createdBy", select: "fname lname company" }
    });
    res.json(user.savedJobs || []);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/saved-jobs/:jobId
router.post("/:jobId", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.savedJobs.includes(req.params.jobId)) {
      user.savedJobs.push(req.params.jobId);
      await user.save();
    }
    res.json({ message: "Job saved." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/saved-jobs/:jobId
router.delete("/:jobId", auth, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { $pull: { savedJobs: req.params.jobId } });
    res.json({ message: "Job removed from saved." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
