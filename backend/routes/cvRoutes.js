const express = require("express");
const router  = express.Router();
const upload  = require("../middlewares/upload");
const { auth } = require("../middlewares/auth");
const { allowRoles } = require("../middlewares/roles");
const cvController = require("../controllers/cvController");

router.post("/upload",       auth, allowRoles("candidate"), upload.single("cv"), cvController.uploadCV);
router.get("/mycvs",         auth, cvController.getMyCVs);
router.get("/file/:id",      auth, cvController.getFile);
router.get("/preview/:id",   auth, cvController.getPreview);   // NEW — both PDF inline + DOCX→HTML
router.delete("/:id",        auth, allowRoles("candidate"), cvController.deleteCV);

module.exports = router;
