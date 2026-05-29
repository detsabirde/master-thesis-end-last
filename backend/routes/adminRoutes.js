const express = require("express");
const router  = express.Router();
const { auth } = require("../middlewares/auth");
const ctrl    = require("../controllers/adminController");

// Admin-only middleware
const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Admin access required." });
  next();
};

// ── User / Recruiter Account Management ──────────────────────────────────────
router.get("/stats",              auth, adminOnly, ctrl.getStats);
router.get("/users",              auth, adminOnly, ctrl.getUsers);
router.get("/recent",             auth, adminOnly, ctrl.getRecent);
router.put("/users/:id/approve",  auth, adminOnly, ctrl.approveRecruiter);
router.put("/users/:id/reject",   auth, adminOnly, ctrl.rejectRecruiter);
router.delete("/users/:id",       auth, adminOnly, ctrl.deleteUser);

// ── Job Post Approval ────────────────────────────────────────────────────────
router.get("/jobs",               auth, adminOnly, ctrl.getAdminJobs);
router.put("/jobs/:id/approve",   auth, adminOnly, ctrl.approveJob);
router.put("/jobs/:id/reject",    auth, adminOnly, ctrl.rejectJob);

// ── One-time migration: approve all legacy data ───────────────────────────────
router.post("/migrate",           auth, adminOnly, ctrl.migrateApproveAll);

module.exports = router;

