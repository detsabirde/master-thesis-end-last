const Application = require("../models/Application");
const Job = require("../models/Job");
const CV = require("../models/CV");
const aiService = require("../services/aiService");
const nodemailer = require("nodemailer");

// Store cancellation timers
const emailTimers = {};

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'no-reply@tawdify.com',
    pass: process.env.EMAIL_PASS || 'dummy'
  }
});

// ─────────────────────────────────────────────
// POST /api/applications/:jobId
// Candidate applies to a job using one of their CVs
// ─────────────────────────────────────────────
exports.applyToJob = async (req, res) => {
  try {
    const { cvId } = req.body;
    const jobId = req.params.jobId;
    const candidateId = req.user._id;

    // 1. Make sure the job exists
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found." });

    // 2. Make sure the CV exists and belongs to this candidate
    const cv = await CV.findOne({ _id: cvId, user: candidateId });
    if (!cv) return res.status(404).json({ message: "CV not found or does not belong to you." });

    // 3. Create the application in the DB first
    //    We save it immediately so the candidate is registered even if AI scoring fails
    const application = await Application.create({
      candidate: candidateId,
      job: jobId,
      cv: cvId,
    });

    // 4. Call the Flask AI engine to get the matching score
    //    We wrap this in try/catch separately — if Flask is down,
    //    we don't crash the whole request, we just leave score as null
    try {
      const score = await aiService.getMatchingScore(cv.filePath, job);

      // Save the score into the application we just created
      application.matchingScore = score;
      await application.save();
    } catch (aiError) {
      // Flask is unavailable or returned an error
      // We log it on the server but don't fail the whole request
      console.error("AI scoring failed (Flask may be offline):", aiError.message);
    }

    res.status(201).json({
      message: "Application submitted successfully.",
      application,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "You have already applied to this job." });
    }
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /api/applications/mine
// Candidate sees all their own applications
// matchingScore is excluded — that is the recruiter's tool, not the candidate's
// ─────────────────────────────────────────────
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ candidate: req.user._id })
      .populate("job", "title description")
      .populate("cv", "fileName")
      .select("-matchingScore"); // ✅ score is hidden from the candidate

    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /api/applications/job/:jobId
// Recruiter sees all applicants for one of their jobs
// Results are sorted by matchingScore descending (best match first)
// ─────────────────────────────────────────────
exports.getJobApplications = async (req, res) => {
  try {
    const jobId = req.params.jobId;

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found." });

    if (job.createdBy.toString() !== req.user._id) {
      return res.status(403).json({ message: "Access denied. This is not your job." });
    }

    const applications = await Application.find({ job: jobId })
      .populate("candidate", "fname lname email about skills avatarColor dob")
      .populate("cv", "fileName filePath")
      .sort({ matchingScore: -1 }); // ✅ best matches appear first

    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// PUT /api/applications/:id/status
// Recruiter updates the status of an application
// If status is set to "accepted":
//   → all other applications by the same candidate are automatically rejected
//   → a candidate can only hold one accepted position
// ─────────────────────────────────────────────
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["pending", "accepted", "rejected"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status value." });
    }

    const application = await Application.findById(req.params.id)
      .populate("job")
      .populate("candidate");

    if (!application) return res.status(404).json({ message: "Application not found." });

    if (application.job.createdBy.toString() !== req.user._id) {
      return res.status(403).json({ message: "Access denied." });
    }

    application.status = status;
    await application.save();

    // Clear any existing delayed email for this application if status is changed
    if (emailTimers[application._id]) {
      clearTimeout(emailTimers[application._id]);
      delete emailTimers[application._id];
    }

    // ─── Auto-reject & Email logic ───────────────────────────────────
    if (status === "accepted") {
      await Application.updateMany(
        {
          candidate: application.candidate._id, // same candidate
          _id: { $ne: application._id },    // every application EXCEPT this one
          status: { $ne: "rejected" },       // skip ones already rejected
        },
        { status: "rejected" }
      );

      // Schedule email sending with a 15 second delay
      emailTimers[application._id] = setTimeout(async () => {
        try {
          const mailOptions = {
            from: process.env.EMAIL_USER || '"Tawdify" <no-reply@tawdify.com>',
            to: application.candidate.email,
            subject: `Congratulations! You have been accepted for: ${application.job.title}`,
            html: `
              <div style="font-family: Arial, sans-serif; color: #333; padding: 20px;">
                <h2 style="color: #0066ff;">Congratulations, ${application.candidate.fname}!</h2>
                <p>We are thrilled to inform you that your application for the <strong>${application.job.title}</strong> position has been successful.</p>
                <p>Our team was very impressed with your background and skills, and we are excited to welcome you aboard.</p>
                <p>We will be in touch with you shortly with further details and next steps.</p>
                <br/>
                <p>Best regards,</p>
                <p><strong>The Tawdify Team</strong></p>
              </div>
            `
          };
          
          console.log(`[Email System] Sending acceptance email to ${application.candidate.email}`);
          if (process.env.EMAIL_USER && process.env.EMAIL_PASS && process.env.EMAIL_PASS !== 'dummy') {
            await transporter.sendMail(mailOptions);
          }
        } catch (err) {
          console.error("Failed to send email:", err);
        }
        delete emailTimers[application._id];
      }, 15000); // 15 seconds delay
    }
    // ─────────────────────────────────────────────────────────────────

    res.json({ message: "Status updated.", application });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// POST /api/applications/:id/evaluate
// Recruiter manually triggers AI re-scoring for one application
// Useful when Flask was offline during the original application
// ─────────────────────────────────────────────
exports.evaluateApplication = async (req, res) => {
  try {
    // Populate both job and cv so we have all the data we need for scoring
    const application = await Application.findById(req.params.id)
      .populate("job")
      .populate("cv");

    if (!application) return res.status(404).json({ message: "Application not found." });

    // Only the recruiter who owns the job can trigger evaluation
    if (application.job.createdBy.toString() !== req.user._id) {
      return res.status(403).json({ message: "Access denied." });
    }

    // Call Flask
    const score = await aiService.getMatchingScore(application.cv.filePath, application.job);

    application.matchingScore = score;
    await application.save();

    res.json({ message: "Evaluation complete.", matchingScore: score, application });
  } catch (err) {
    res.status(500).json({ message: "AI scoring failed: " + err.message });
  }
};

