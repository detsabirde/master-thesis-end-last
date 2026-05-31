const express = require("express");
const router  = express.Router();
const {
  register, login, googleAuth, getMe, updateProfile, getCompany, uploadImage,
} = require("../controllers/authController");
const { auth }     = require("../middlewares/auth");
const uploadImageMiddleware = require("../middlewares/uploadImage");

router.post("/register",           register);
router.post("/login",              login);
router.post("/google",             googleAuth);
router.get( "/me",          auth,  getMe);
router.put( "/profile",     auth,  updateProfile);
router.get( "/company/:id", auth,  getCompany);   // Public company profile

// Image uploads — ?type=avatar|logo|banner
router.post("/upload-image", auth, uploadImageMiddleware.single("image"), uploadImage);

module.exports = router;
