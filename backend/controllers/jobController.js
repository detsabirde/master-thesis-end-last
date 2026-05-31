const Job = require("../models/Job");

// POST /api/jobs — recruiters only
exports.createJob = async (req, res) => {
  try {
    const {
      title, description, requiredSkills, contractType, sector,
      experienceLevel, salaryRange, deadline,
    } = req.body;

    // Fetch user to inherit location snapshot
    const User = require("../models/User");
    const user = await User.findById(req.user._id);

    const job = await Job.create({
      title,
      description,
      requiredSkills: requiredSkills || [],
      createdBy: req.user._id,
      location:  { wilaya: user.companyWilaya || "", city: "", address: "" },
      coordinates: user.companyCoordinates || {},
      contractType: contractType || "CDI",
      sector:      sector || "",
      experienceLevel: experienceLevel || "Mid",
      salaryRange: salaryRange || {},
      deadline:    deadline || null,
      status: "pending", // always starts pending admin approval
    });

    res.status(201).json({ message: "Job submitted for review", job });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/jobs
// Recruiters → see ONLY their own jobs (all statuses)
// Candidates  → see ALL approved jobs (with recruiter info)
exports.getJobs = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === "recruiter") {
      filter = { createdBy: req.user._id };
    } else {
      filter = { 
        status: "approved",
        isOpen: true,
        $or: [{ deadline: null }, { deadline: { $gte: new Date() } }]
      };
    }

    const jobs = await Job.find(filter)
      .populate("createdBy", "fname lname email avatarColor avatarImage company companyLogo companySector companyWilaya")
      .sort({ createdAt: -1 });

    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/jobs/map — approved jobs with coordinates (for map view)
exports.getMapJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      status: "approved",
      isOpen: true,
      $or: [{ deadline: null }, { deadline: { $gte: new Date() } }],
      "coordinates.lat": { $exists: true, $ne: null },
      "coordinates.lng": { $exists: true, $ne: null },
    })
      .populate("createdBy", "fname lname company companyLogo avatarColor companyWilaya")
      .select("title contractType sector location coordinates createdBy createdAt")
      .sort({ createdAt: -1 });

    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/jobs/:id
exports.getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate("createdBy", "fname lname email company companyLogo companyBanner companySector companySize companyWilaya companyWebsite companyAbout companyCoordinates avatarColor");
    if (!job) return res.status(404).json({ message: "Job not found" });

    // increment views
    await Job.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });

    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/jobs/:id — recruiter who owns the job only
exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.createdBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not allowed" });

    // Build safe $set payload — do not let client override status/owner
    const {
      title, description, requiredSkills, contractType, experienceLevel,
      sector, location, coordinates, salaryRange, deadline,
    } = req.body;

    const update = {
      status: "pending",         // re-queue for approval
      rejectionReason: "",
    };
    if (title           !== undefined) update.title           = title;
    if (description     !== undefined) update.description     = description;
    if (requiredSkills  !== undefined) update.requiredSkills  = requiredSkills;
    if (contractType    !== undefined) update.contractType    = contractType;
    if (experienceLevel !== undefined) update.experienceLevel = experienceLevel;
    if (sector          !== undefined) update.sector          = sector;
    if (location        !== undefined) update.location        = location;
    if (coordinates     !== undefined) update.coordinates     = coordinates;
    if (salaryRange     !== undefined) update.salaryRange     = salaryRange;
    if (deadline        !== undefined) update.deadline        = deadline || null;

    const updated = await Job.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true }
    );
    res.json({ message: "Job updated and sent for re-approval", job: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// DELETE /api/jobs/:id
exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.createdBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not allowed" });
    await job.deleteOne();
    res.json({ message: "Job deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/jobs/:id/toggle-status
exports.toggleJobStatus = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.createdBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not allowed" });
    
    job.isOpen = !job.isOpen;
    await job.save();
    
    res.json({ message: `Job marked as ${job.isOpen ? 'available' : 'unavailable'}`, job });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
