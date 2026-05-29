const express = require("express");
const router = express.Router();
const { register, login, getMe, updateProfile, getCompany } = require("../controllers/authController");
const { auth } = require("../middlewares/auth");
const uploadAvatarMiddleware = require("../middlewares/uploadAvatar");

router.post("/register",           register);
router.post("/login",              login);
router.get("/me",           auth,  getMe);
router.put("/profile",      auth,  updateProfile);
router.get("/company/:id",  auth,  getCompany);   // Public company profile
// router.post("/avatar",   auth, uploadAvatarMiddleware.single("avatar"), uploadAvatar);

module.exports = router;

