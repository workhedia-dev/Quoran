const fs = require("fs");
const { fetchSurahAyahs } = require("../services/quranService");
const { transcribeArabicAudio } = require("../services/openaiTranscriptionService");
const { analyzeRecitation } = require("../services/recitationMatcher");

async function analyzeSurahRecitation(req, res) {
  const file = req.file;
  const { surahNumber } = req.body;

  if (!surahNumber) {
    return res.status(400).json({ message: "surahNumber is required." });
  }

  if (!file) {
    return res.status(400).json({ message: "Audio file is required." });
  }

  try {
    const surahData = await fetchSurahAyahs(surahNumber);
    const prompt = [
      `This audio is a Quran recitation from Surah ${surahData.surah.name}.`,
      "Transcribe in Arabic only.",
      "Prefer exact Quranic wording when the audio is clear.",
      "Do not translate.",
    ].join(" ");

    const transcription = await transcribeArabicAudio(file.path, prompt);
    const analysis = analyzeRecitation({
      surah: surahData.surah,
      ayahs: surahData.ayahs,
      transcriptText: transcription.text || "",
    });

    return res.json({
      transcription: {
        text: transcription.text || "",
        words: transcription.words || [],
      },
      analysis,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to analyze recitation.",
      error: error.message,
    });
  } finally {
    if (file?.path && fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
  }
}

module.exports = {
  analyzeSurahRecitation,
};
