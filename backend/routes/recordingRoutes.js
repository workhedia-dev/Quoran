const express = require("express");
const recordingController = require("../controllers/recordingController");
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/", authMiddleware, recordingController.listRecordings);
router.post("/", authMiddleware, upload.single("audio"), recordingController.uploadRecording);

module.exports = router;
