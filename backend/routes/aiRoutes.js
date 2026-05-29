const express = require("express");
const router = express.Router();
const { generateCoverLetter, generateInterviewPrep } = require("../controllers/aiController");
const { auth } = require("../middlewares/auth");

router.post("/cover-letter", auth, generateCoverLetter);
router.post("/interview-prep", auth, generateInterviewPrep);

module.exports = router;
