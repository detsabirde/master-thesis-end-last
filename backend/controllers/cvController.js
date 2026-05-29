const CV   = require("../models/CV");
const fs   = require("fs");
const path = require("path");
let mammoth;
try { mammoth = require("mammoth"); } catch { mammoth = null; }

// POST /api/cv/upload
exports.uploadCV = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded." });
    const cv = await CV.create({
      user: req.user._id,
      fileName: req.file.originalname,
      filePath: req.file.path,
    });
    res.status(201).json({ message: "CV uploaded successfully.", cv });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/cv/mycvs
exports.getMyCVs = async (req, res) => {
  try {
    const cvs = await CV.find({ user: req.user._id });
    res.json(cvs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/cv/file/:id  — stream file (PDF inline, DOCX download)
exports.getFile = async (req, res) => {
  try {
    const cv = await CV.findById(req.params.id);
    if (!cv) return res.status(404).json({ message: "CV not found." });

    if (req.user.role === "candidate" && cv.user.toString() !== req.user._id)
      return res.status(403).json({ message: "Access denied." });

    if (!fs.existsSync(cv.filePath))
      return res.status(404).json({ message: "File not found on server." });

    const ext = path.extname(cv.fileName).toLowerCase();
    const disposition = ext === ".pdf" ? "inline" : "attachment";

    res.setHeader("Content-Disposition", `${disposition}; filename="${cv.fileName}"`);
    res.setHeader("Content-Type", ext === ".pdf"
      ? "application/pdf"
      : "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
    fs.createReadStream(cv.filePath).pipe(res);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/cv/preview/:id  — returns HTML for DOCX (view in browser), raw PDF for PDF
exports.getPreview = async (req, res) => {
  try {
    const cv = await CV.findById(req.params.id);
    if (!cv) return res.status(404).json({ message: "CV not found." });

    if (req.user.role === "candidate" && cv.user.toString() !== req.user._id)
      return res.status(403).json({ message: "Access denied." });

    if (!fs.existsSync(cv.filePath))
      return res.status(404).json({ message: "File not found on server." });

    const ext = path.extname(cv.fileName).toLowerCase();

    if (ext === ".pdf") {
      // PDFs: serve inline — browser renders them natively
      res.setHeader("Content-Disposition", `inline; filename="${cv.fileName}"`);
      res.setHeader("Content-Type", "application/pdf");
      return fs.createReadStream(cv.filePath).pipe(res);
    }

    if (ext === ".docx") {
      if (!mammoth) {
        // mammoth not installed — fall back to download
        res.setHeader("Content-Disposition", `attachment; filename="${cv.fileName}"`);
        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
        return fs.createReadStream(cv.filePath).pipe(res);
      }

      // Convert DOCX → HTML with mammoth so the browser can display it
      const result = await mammoth.convertToHtml({ path: cv.filePath });

      const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${cv.fileName}</title>
  <style>
    body { font-family: 'Inter', sans-serif; max-width: 820px; margin: 40px auto; padding: 0 32px; color: #191c1e; font-size: 14px; line-height: 1.7; }
    h1,h2,h3 { font-family: 'Manrope', sans-serif; color: #041627; margin-top: 1.5em; }
    table { border-collapse: collapse; width: 100%; margin: 16px 0; }
    td, th { border: 1px solid #e0e3e5; padding: 8px 12px; }
    p { margin: 0.6em 0; }
    a { color: #006397; }
  </style>
  <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@700&family=Inter:wght@400;500&display=swap" rel="stylesheet">
</head>
<body>${result.value}</body>
</html>`;

      res.setHeader("Content-Type", "text/html; charset=utf-8");
      return res.send(html);
    }

    res.status(415).json({ message: "Unsupported file type for preview." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/cv/:id
exports.deleteCV = async (req, res) => {
  try {
    const cv = await CV.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!cv) return res.status(404).json({ message: "CV not found." });
    if (fs.existsSync(cv.filePath)) fs.unlinkSync(cv.filePath);
    res.json({ message: "CV deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
