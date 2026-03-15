const { fetchSurahs, fetchSurahAyahs } = require("../services/quranService");

async function listSurahs(req, res) {
  try {
    const search = (req.query.search || "").trim().toLowerCase();
    const revelationType = (req.query.revelationType || "").trim().toLowerCase();
    let surahs = await fetchSurahs();

    if (search) {
      surahs = surahs.filter((surah) =>
        surah.name.toLowerCase().includes(search) ||
        surah.arabicName.includes(req.query.search) ||
        String(surah.number).includes(search)
      );
    }

    if (revelationType) {
      surahs = surahs.filter((surah) => surah.revelationType.toLowerCase() === revelationType);
    }

    return res.json({ surahs });
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch surahs.", error: error.message });
  }
}

async function getSurahAyahs(req, res) {
  try {
    const { surahNumber } = req.params;
    const ayahFilter = Number(req.query.ayah || 0);
    const query = (req.query.query || "").trim();
    const surahData = await fetchSurahAyahs(surahNumber);
    let ayahs = surahData.ayahs;

    if (ayahFilter) {
      ayahs = ayahs.filter((ayah) => ayah.ayahNumber === ayahFilter);
    }

    if (query) {
      ayahs = ayahs.filter(
        (ayah) => ayah.text.includes(query) || String(ayah.ayahNumber).includes(query)
      );
    }

    return res.json({
      surah: surahData.surah,
      ayahs,
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch ayahs.", error: error.message });
  }
}

module.exports = {
  listSurahs,
  getSurahAyahs,
};
