const express = require("express");
const quranController = require("../controllers/quranController");

const router = express.Router();

router.get("/surahs", quranController.listSurahs);
router.get("/surahs/:surahNumber", quranController.getSurahAyahs);

module.exports = router;
