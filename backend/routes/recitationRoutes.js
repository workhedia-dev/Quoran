const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const recitationController = require("../controllers/recitationController");

const router = express.Router();

router.post(
  "/analyze-surah",
  authMiddleware,
  upload.single("audio"),
  recitationController.analyzeSurahRecitation
);

module.exports = router;
