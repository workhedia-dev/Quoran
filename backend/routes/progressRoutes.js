const express = require("express");
const progressController = require("../controllers/progressController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/dashboard", authMiddleware, progressController.getDashboard);
router.post("/", authMiddleware, progressController.recordProgress);

module.exports = router;
