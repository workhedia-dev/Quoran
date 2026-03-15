const db = require("../config/db");

async function addProgress({ userId, surahNumber, ayahNumber }) {
  const result = await db.query(
    `INSERT INTO memorization_progress (user_id, surah_number, ayah_number)
     VALUES ($1, $2, $3)
     RETURNING id, user_id, surah_number, ayah_number, practiced_at`,
    [userId, surahNumber, ayahNumber]
  );

  return result.rows[0];
}

async function getRecentProgress(userId, limit = 10) {
  const result = await db.query(
    `SELECT id, user_id, surah_number, ayah_number, practiced_at
     FROM memorization_progress
     WHERE user_id = $1
     ORDER BY practiced_at DESC
     LIMIT $2`,
    [userId, limit]
  );

  return result.rows;
}

async function getDashboardStats(userId) {
  const totalsResult = await db.query(
    `SELECT COUNT(*) AS total_practiced
     FROM memorization_progress
     WHERE user_id = $1`,
    [userId]
  );

  const lastResult = await db.query(
    `SELECT surah_number, ayah_number, practiced_at
     FROM memorization_progress
     WHERE user_id = $1
     ORDER BY practiced_at DESC
     LIMIT 1`,
    [userId]
  );

  const surahProgressResult = await db.query(
    `SELECT surah_number, COUNT(*) AS verses_practiced, MAX(practiced_at) AS last_practiced_at
     FROM memorization_progress
     WHERE user_id = $1
     GROUP BY surah_number
     ORDER BY last_practiced_at DESC
     LIMIT 5`,
    [userId]
  );

  const activeSurahsResult = await db.query(
    `SELECT COUNT(DISTINCT surah_number) AS active_surahs
     FROM memorization_progress
     WHERE user_id = $1`,
    [userId]
  );

  const weeklyResult = await db.query(
    `SELECT COUNT(*) AS practiced_this_week
     FROM memorization_progress
     WHERE user_id = $1
       AND datetime(practiced_at) >= datetime('now', '-7 days')`,
    [userId]
  );

  return {
    totalVersesPracticed: totalsResult.rows[0]?.total_practiced || 0,
    lastStudied: lastResult.rows[0] || null,
    progressBySurah: surahProgressResult.rows,
    activeSurahs: activeSurahsResult.rows[0]?.active_surahs || 0,
    practicedThisWeek: weeklyResult.rows[0]?.practiced_this_week || 0,
  };
}

module.exports = {
  addProgress,
  getRecentProgress,
  getDashboardStats,
};
