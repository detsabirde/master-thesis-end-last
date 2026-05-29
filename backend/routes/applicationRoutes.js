const express = require("express");
const router = express.Router();
const { auth } = require("../middlewares/auth");
const { allowRoles } = require("../middlewares/roles");
const applicationController = require("../controllers/applicationController");

// POST /api/applications/:jobId
// Candidate applies to a job (AI scoring runs automatically)
router.post("/:jobId", auth, allowRoles("candidate"), applicationController.applyToJob);

// GET /api/applications/mine
// Candidate sees their own applications
router.get("/mine", auth, allowRoles("candidate"), applicationController.getMyApplications);

// GET /api/applications/job/:jobId
// Recruiter sees all applicants for a job, sorted by matching score
router.get("/job/:jobId", auth, allowRoles("recruiter"), applicationController.getJobApplications);

// PUT /api/applications/:id/status
// Recruiter updates application status
router.put("/:id/status", auth, allowRoles("recruiter"), applicationController.updateApplicationStatus);

// POST /api/applications/:id/evaluate
// Recruiter manually triggers AI re-scoring (if Flask was offline during application)
router.post("/:id/evaluate", auth, allowRoles("recruiter"), applicationController.evaluateApplication);

module.exports = router;
