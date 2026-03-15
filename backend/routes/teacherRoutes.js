const express = require("express");
const teacherController = require("../controllers/teacherController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/groups", authMiddleware, authMiddleware.requireRole("teacher"), teacherController.createGroup);
router.post("/students", authMiddleware, authMiddleware.requireRole("teacher"), teacherController.createStudent);

module.exports = router;
