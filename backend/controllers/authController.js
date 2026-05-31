const fs   = require("fs");
const path = require("path");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt    = require("jsonwebtoken");
const { loginValidation, registerValidation } = require("../validations/authValidation");
const { OAuth2Client } = require("google-auth-library");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);


// Helper — calculate age from date of birth
function calcAge(dob) {
  if (!dob) return null;
  const today = new Date();
  const birth = new Date(dob);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

// Helper — safe user object (no password)
function safeUser(user) {
  return {
    id:                  user._id,
    fname:               user.fname,
    lname:               user.lname,
    email:               user.email,
    role:                user.role,
    dob:                 user.dob,
    about:               user.about,
    skills:              user.skills,
    avatarColor:         user.avatarColor,
    avatarImage:         user.avatarImage,
    company:             user.company,
    isApproved:          user.isApproved,
    rejectionReason:     user.rejectionReason,
    companyLogo:         user.companyLogo,
    companyBanner:       user.companyBanner,
    companyAbout:        user.companyAbout,
    companySector:       user.companySector,
    companySize:         user.companySize,
    companyWilaya:       user.companyWilaya,
    companyCity:         user.companyCity,
    companyWebsite:      user.companyWebsite,
    companyCoordinates:  user.companyCoordinates,
  };
}

// POST /api/auth/register
exports.register = async (req, res) => {
  const { error } = registerValidation.validate(req.body);
  if (error) return res.status(400).json({ message: error.message });

  try {
    const { fname, lname, email, password, role, dob, company } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists)
      return res.status(400).json({ message: "You already have an account." });

    const salt       = await bcrypt.genSalt(10);
    const hashedPass = await bcrypt.hash(password, salt);

    const newUser = new User({ fname, lname, email, password: hashedPass, role, dob: dob || null, company: company || '' });
    await newUser.save();

    res.status(200).json({ message: "User registered successfully ✅." });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const { error } = loginValidation.validate(req.body);
  if (error) return res.status(400).json({ message: error.message });

  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid email or password." });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: "Invalid email or password." });

    const token = jwt.sign({ _id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({ message: "Login successful", token, user: safeUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

// GET /api/auth/company/:id — public company profile
exports.getCompany = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(
      "fname lname company avatarColor avatarImage companyLogo companyBanner " +
      "companyAbout companySector companySize companyWilaya companyWebsite " +
      "companyCoordinates isApproved createdAt"
    );
    if (!user) return res.status(404).json({ message: "Company not found." });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};


// PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
  try {
    const {
      fname, lname, email, currentPassword, newPassword, about, skills, avatarColor, avatarImage, dob,
      // Company profile fields (recruiter only)
      company, companyAbout, companySector, companySize, companyWilaya, companyWebsite,
      companyLogo, companyBanner, companyCoordinates,
    } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found." });

    if (newPassword) {
      if (!currentPassword)
        return res.status(400).json({ message: "Please provide your current password." });
      const match = await bcrypt.compare(currentPassword, user.password);
      if (!match)
        return res.status(400).json({ message: "Current password is incorrect." });
      if (newPassword.length < 6)
        return res.status(400).json({ message: "New password must be at least 6 characters." });
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(newPassword, salt);
    }

    if (email && email !== user.email) {
      const taken = await User.findOne({ email });
      if (taken) return res.status(400).json({ message: "Email already in use." });
      user.email = email;
    }

    // Core fields
    if (fname)                   user.fname       = fname;
    if (lname)                   user.lname       = lname;
    if (about !== undefined)     user.about       = about;
    if (dob   !== undefined)     user.dob         = dob || null;
    if (avatarColor)             user.avatarColor  = avatarColor;
    if (avatarImage !== undefined) user.avatarImage = avatarImage || null;
    if (skills !== undefined) {
      user.skills = Array.isArray(skills)
        ? skills
        : skills.split(",").map(s => s.trim()).filter(Boolean);
    }

    // Company profile fields (recruiter)
    if (user.role === "recruiter") {
      const {
        company, companyAbout, companySector, companySize,
        companyWilaya, companyCity, companyWebsite, companyLogo, companyBanner, companyCoordinates,
      } = req.body;
      if (company       !== undefined) user.company       = company;
      if (companyAbout  !== undefined) user.companyAbout  = companyAbout;
      if (companySector !== undefined) user.companySector = companySector;
      if (companySize)                 user.companySize   = companySize;
      if (companyWilaya !== undefined) user.companyWilaya = companyWilaya;
      if (companyCity   !== undefined) user.companyCity   = companyCity;
      if (companyWebsite!== undefined) user.companyWebsite= companyWebsite;
      if (companyLogo   !== undefined) user.companyLogo   = companyLogo;
      if (companyBanner !== undefined) user.companyBanner = companyBanner;
      if (companyCoordinates !== undefined) user.companyCoordinates = companyCoordinates;
    }

    await user.save();

    res.json({ message: "Profile updated successfully.", user: safeUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

// POST /api/auth/upload-image?type=avatar|logo|banner
exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded." });

    const user   = await User.findById(req.user._id);
    if (!user)   return res.status(404).json({ message: "User not found." });

    const type   = req.query.type || "avatar"; // avatar | logo | banner
    const folder = type === "logo" ? "logos" : type === "banner" ? "banners" : "avatars";
    const fileUrl = `/uploads/${folder}/${req.file.filename}`;

    // Delete old file from disk (best-effort)
    let oldPath = null;
    if (type === "avatar"  && user.avatarImage)  oldPath = user.avatarImage;
    if (type === "logo"   && user.companyLogo)   oldPath = user.companyLogo;
    if (type === "banner" && user.companyBanner) oldPath = user.companyBanner;
    if (oldPath && oldPath.startsWith("/uploads/")) {
      const abs = path.join(__dirname, "..", oldPath);
      if (fs.existsSync(abs)) fs.unlinkSync(abs);
    }

    // Persist to user record
    if (type === "avatar")  user.avatarImage   = fileUrl;
    if (type === "logo")    user.companyLogo   = fileUrl;
    if (type === "banner")  user.companyBanner = fileUrl;
    await user.save();

    res.json({ url: fileUrl, user: safeUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error." });
  }
};

// POST /api/auth/google
exports.googleAuth = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ message: "No token provided." });

    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    
    const payload = ticket.getPayload();
    const { email, given_name, family_name, sub, picture } = payload;

    let user = await User.findOne({ email });

    if (!user) {
      user = new User({
        fname: given_name || "Google User",
        lname: family_name || "",
        email: email,
        googleId: sub,
        role: "candidate",
        avatarImage: picture || null,
      });
      await user.save();
    } else if (!user.googleId) {
      user.googleId = sub;
      await user.save();
    }

    const jwtToken = jwt.sign({ _id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({ message: "Google login successful", token: jwtToken, user: safeUser(user) });
  } catch (err) {
    console.error("Google auth error:", err);
    res.status(500).json({ message: "Google authentication failed." });
  }
};
