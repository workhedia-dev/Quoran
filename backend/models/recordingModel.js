const db = require("../config/db");

async function createRecording({ userId, surahNumber, ayahNumber, filePath, fileName, mimeType }) {
  const result = await db.query(
    `INSERT INTO recordings (user_id, surah_number, ayah_number, file_path, file_name, mime_type)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, user_id, surah_number, ayah_number, file_path, file_name, mime_type, created_at`,
    [userId, surahNumber, ayahNumber, filePath, fileName, mimeType]
  );

  return result.rows[0];
}

async function listRecordings(userId, options = {}) {
  const { limit = 10, surahNumber, ayahNumber, query } = options;
  const filters = ["user_id = $1"];
  const params = [userId];

  if (surahNumber) {
    params.push(Number(surahNumber));
    filters.push(`surah_number = $${params.length}`);
  }

  if (ayahNumber) {
    params.push(Number(ayahNumber));
    filters.push(`ayah_number = $${params.length}`);
  }

  if (query) {
    params.push(`%${query.toLowerCase()}%`);
    filters.push(`LOWER(file_name) LIKE $${params.length}`);
  }

  params.push(Number(limit));

  const result = await db.query(
    `SELECT id, user_id, surah_number, ayah_number, file_path, file_name, mime_type, created_at
     FROM recordings
     WHERE ${filters.join(" AND ")}
     ORDER BY created_at DESC
     LIMIT $${params.length}`,
    params
  );

  return result.rows;
}

module.exports = {
  createRecording,
  listRecordings,
};
