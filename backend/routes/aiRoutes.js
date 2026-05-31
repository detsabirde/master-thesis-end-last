const express = require("express");
const router = express.Router();
const { generateCoverLetter, generateInterviewPrep, analyseCV } = require("../controllers/aiController");
const { auth } = require("../middlewares/auth");

router.post("/cover-letter", auth, generateCoverLetter);
router.post("/interview-prep", auth, generateInterviewPrep);
router.post("/analyse-cv", auth, analyseCV);

module.exports = router;
