const express = require("express");
const router = express.Router();
const { auth } = require("../middlewares/auth");
const { allowRoles } = require("../middlewares/roles");
const jobController = require("../controllers/jobController");

router.post("/",    auth, allowRoles("recruiter"), jobController.createJob);
router.get("/",     auth, jobController.getJobs);
router.get("/map",  auth, jobController.getMapJobs);   // ← must be before /:id
router.get("/:id",  auth, jobController.getJob);
router.put("/:id",  auth, allowRoles("recruiter"), jobController.updateJob);
router.patch("/:id/toggle-status", auth, allowRoles("recruiter"), jobController.toggleJobStatus);
router.delete("/:id", auth, allowRoles("recruiter"), jobController.deleteJob);

module.exports = router;

