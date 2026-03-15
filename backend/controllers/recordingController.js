const recordingModel = require("../models/recordingModel");

async function uploadRecording(req, res) {
  try {
    const { surahNumber, ayahNumber } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "Audio file is required." });
    }

    const recording = await recordingModel.createRecording({
      userId: req.user.id,
      surahNumber: Number(surahNumber) || null,
      ayahNumber: Number(ayahNumber) || null,
      filePath: `/uploads/${file.filename}`,
      fileName: file.originalname,
      mimeType: file.mimetype,
    });

    return res.status(201).json({ recording });
  } catch (error) {
    return res.status(500).json({ message: "Unable to upload recording.", error: error.message });
  }
}

async function listRecordings(req, res) {
  try {
    const recordings = await recordingModel.listRecordings(req.user.id, {
      limit: req.query.limit || 20,
      surahNumber: req.query.surahNumber,
      ayahNumber: req.query.ayahNumber,
      query: req.query.query,
    });
    return res.json({ recordings });
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch recordings.", error: error.message });
  }
}

module.exports = {
  uploadRecording,
  listRecordings,
};
