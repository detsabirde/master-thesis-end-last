const multer = require("multer");
const fs = require("fs");
const path = require("path");

// Make sure the upload folder exists when the server starts
// If it doesn't exist, create it automatically
const uploadDir = path.join(__dirname, "../uploads/cvs");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // e.g. "1720000000000-john_cv.pdf"
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error("Only PDF and DOCX files are allowed."), false);
};

module.exports = multer({ storage, fileFilter });