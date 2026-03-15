const axios = require("axios");

const API_BASE_URL = "https://api.alquran.cloud/v1";
const AUDIO_BASE_URL = "https://cdn.islamic.network/quran/audio/128/ar.alafasy";

async function fetchSurahs() {
  const response = await axios.get(`${API_BASE_URL}/surah`);
  return response.data.data.map((surah) => ({
    number: surah.number,
    name: surah.englishName,
    arabicName: surah.name,
    revelationType: surah.revelationType,
    ayahCount: surah.numberOfAyahs,
  }));
}

async function fetchSurahAyahs(surahNumber) {
  const response = await axios.get(`${API_BASE_URL}/surah/${surahNumber}/quran-uthmani`);
  const surah = response.data.data;
  const mushafPages = [...new Set(surah.ayahs.map((ayah) => ayah.page))];

  return {
    surah: {
      number: surah.number,
      name: surah.englishName,
      arabicName: surah.name,
      revelationType: surah.revelationType,
      ayahCount: surah.numberOfAyahs,
      mushafPages,
    },
    ayahs: surah.ayahs.map((ayah) => ({
      globalNumber: ayah.number,
      ayahNumber: ayah.numberInSurah,
      text: ayah.text,
      audioUrl: `${AUDIO_BASE_URL}/${ayah.number}.mp3`,
      page: ayah.page,
      juz: ayah.juz,
      hizbQuarter: ayah.hizbQuarter,
    })),
  };
}

module.exports = {
  fetchSurahs,
  fetchSurahAyahs,
  AUDIO_BASE_URL,
};
