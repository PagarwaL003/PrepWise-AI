const express = require("express");
const {
  registerUser,
  loginUser,
  getUserProfile,
} = require("../controllers/authController");
const { protect } = require("../middlewares/authMiddleware");
const { upload } = require("../middlewares/uploadMiddleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login",  loginUser);
router.get("/profile", protect , getUserProfile);

router.post("/upload-image", (req, res) => {
  // Use the multer middleware and handle errors explicitly to avoid 500s
  upload.single("image")(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    // Return the image as a data URL so it can be stored with the user
    // (no persistent disk on Vercel).
    const imageUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
    res.status(200).json({ imageUrl });
  });
});

module.exports = router;
