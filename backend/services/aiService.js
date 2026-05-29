const axios = require("axios");

// The Flask AI engine runs on this URL (set in .env)
const FLASK_URL = process.env.FLASK_URL || "http://localhost:5000";

// ─────────────────────────────────────────────────────────────
// getMatchingScore
//
// Sends the CV file path + job details to the Flask API
// and returns a numeric matching score (0 to 100)
//
// Parameters:
//   cvFilePath  — path to the CV file on disk (e.g. "uploads/cvs/1720000000-john.pdf")
//   job         — the full job document from MongoDB
//
// Returns:
//   a number between 0 and 100, or throws an error if Flask is unreachable
// ─────────────────────────────────────────────────────────────
exports.getMatchingScore = async (cvFilePath, job) => {
  const response = await axios.post(
    `${FLASK_URL}/match`,
    {
      cv_path: cvFilePath,              // Flask will read and parse this file
      job_title: job.title,
      job_description: job.description,
      required_skills: job.requiredSkills,  // array of strings
    },
    {
      timeout: 15000,  // wait max 15 seconds — if Flask takes longer, we stop waiting
    }
  );

  // We expect Flask to return: { score: 85 }
  // The score is a number from 0 to 100
  return response.data.score;
};
