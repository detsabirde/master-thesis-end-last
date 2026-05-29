const User        = require("../models/User");
const Job         = require("../models/Job");
const CV          = require("../models/CV");
const Application = require("../models/Application");

// GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const [candidates, recruiters, jobs, applications, pendingRecruiters, pendingJobs] = await Promise.all([
      User.countDocuments({ role: "candidate" }),
      User.countDocuments({ role: "recruiter" }),
      Job.countDocuments({ status: "approved" }),
      Application.countDocuments(),
      User.countDocuments({ role: "recruiter", isApproved: false }),
      Job.countDocuments({ status: "pending" }),
    ]);
    res.json({ candidates, recruiters, jobs, applications, pendingRecruiters, pendingJobs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/users
exports.getUsers = async (req, res) => {
  try {
    const { role, search } = req.query;
    const filter = {};
    if (role && role !== "all") filter.role = role;
    if (search) filter.$or = [
      { fname: new RegExp(search, "i") },
      { lname:  new RegExp(search, "i") },
      { email:  new RegExp(search, "i") },
    ];
    const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/users/:id/approve  — approve recruiter account
exports.approveRecruiter = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isApproved: true, rejectionReason: "" },
      { new: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ message: "Recruiter approved.", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/users/:id/reject — reject with optional reason
exports.rejectRecruiter = async (req, res) => {
  try {
    const { reason } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isApproved: false, rejectionReason: reason || "" },
      { new: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ message: "Recruiter rejected.", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/recent  — recent activity
exports.getRecent = async (req, res) => {
  try {
    const [recentUsers, recentJobs, recentApps] = await Promise.all([
      User.find().select("fname lname email role createdAt isApproved").sort({ createdAt: -1 }).limit(5),
      Job.find().populate("createdBy","fname lname company").sort({ createdAt: -1 }).limit(5),
      Application.find().populate("candidate","fname lname").populate("job","title").sort({ createdAt: -1 }).limit(5),
    ]);
    res.json({ recentUsers, recentJobs, recentApps });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── Job Approval ─────────────────────────────────────────────────────────────

// GET /api/admin/jobs — all jobs for admin review (with pagination)
exports.getAdminJobs = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status && status !== "all" ? { status } : {};
    const jobs = await Job.find(filter)
      .populate("createdBy", "fname lname email company companyLogo avatarColor isApproved")
      .sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/jobs/:id/approve
exports.approveJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { status: "approved", rejectionReason: "" },
      { new: true }
    ).populate("createdBy", "fname lname company");
    if (!job) return res.status(404).json({ message: "Job not found." });
    res.json({ message: "Job approved.", job });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/jobs/:id/reject
exports.rejectJob = async (req, res) => {
  try {
    const { reason } = req.body;
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { status: "rejected", rejectionReason: reason || "" },
      { new: true }
    ).populate("createdBy", "fname lname company");
    if (!job) return res.status(404).json({ message: "Job not found." });
    res.json({ message: "Job rejected.", job });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/admin/migrate — approve all legacy jobs/recruiters with no status
// Run ONCE after upgrading the schema. Safe to run multiple times (idempotent).
exports.migrateApproveAll = async (req, res) => {
  try {
    // Approve all jobs that have no status field OR have status undefined/null
    const jobResult = await Job.updateMany(
      { status: { $in: [null, undefined, ""] } },
      { $set: { status: "approved", rejectionReason: "" } }
    );

    // Approve all recruiters that have isApproved not set
    const userResult = await User.updateMany(
      { role: "recruiter", isApproved: { $in: [null, undefined] } },
      { $set: { isApproved: true, rejectionReason: "" } }
    );

    res.json({
      message: "Migration complete.",
      jobsApproved: jobResult.modifiedCount,
      recruitersApproved: userResult.modifiedCount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

