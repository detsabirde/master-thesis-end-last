const multer = require("multer");
const fs     = require("fs");
const path   = require("path");

// Ensure upload directories exist
const dirs = ["avatars", "logos", "banners"].map(d =>
  path.join(__dirname, "../uploads", d)
);
dirs.forEach(d => { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Use query param or field name to decide sub-folder
    const type = req.query.type || "avatar"; // avatar | logo | banner
    const folder = type === "logo" ? "logos" : type === "banner" ? "banners" : "avatars";
    cb(null, path.join(__dirname, "../uploads", folder));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    cb(null, `${req.user._id}-${Date.now()}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error("Only JPEG, PNG, WebP and GIF images are allowed."), false);
};

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});
