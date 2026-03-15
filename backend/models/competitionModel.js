const db = require("../config/db");

const scoreSelect = `
  SELECT
    u.id,
    u.name,
    u.login,
    u.group_id,
    g.name AS group_name,
    COALESCE(progress.total_progress, 0) AS total_progress,
    COALESCE(progress.weekly_progress, 0) AS weekly_progress,
    COALESCE(progress.active_surahs, 0) AS active_surahs,
    COALESCE(recordings.recording_count, 0) AS recording_count,
    (
      COALESCE(progress.total_progress, 0) * 10 +
      COALESCE(progress.weekly_progress, 0) * 5 +
      COALESCE(progress.active_surahs, 0) * 15 +
      COALESCE(recordings.recording_count, 0) * 20
    ) AS total_score
  FROM users u
  LEFT JOIN groups g ON g.id = u.group_id
  LEFT JOIN (
    SELECT
      user_id,
      COUNT(*) AS total_progress,
      SUM(CASE WHEN datetime(practiced_at) >= datetime('now', '-7 days') THEN 1 ELSE 0 END) AS weekly_progress,
      COUNT(DISTINCT surah_number) AS active_surahs
    FROM memorization_progress
    GROUP BY user_id
  ) progress ON progress.user_id = u.id
  LEFT JOIN (
    SELECT user_id, COUNT(*) AS recording_count
    FROM recordings
    GROUP BY user_id
  ) recordings ON recordings.user_id = u.id
`;

async function listLeaderboardByGroup(groupId, limit = 10) {
  const queryText = `${scoreSelect}
     WHERE u.role = 'student' AND u.group_id = $1
     ORDER BY total_score DESC, weekly_progress DESC, u.name ASC`;
  const result = limit
    ? await db.query(`${queryText} LIMIT $2`, [groupId, limit])
    : await db.query(queryText, [groupId]);

  return result.rows;
}

async function getStudentCompetition(userId) {
  const studentResult = await db.query(
    `${scoreSelect}
     LEFT JOIN users teacher ON teacher.id = u.teacher_id
     WHERE u.id = $1
     LIMIT 1`,
    [userId]
  );

  const student = studentResult.rows[0];
  if (!student || !student.group_id) {
    return {
      score: student?.total_score || 0,
      rank: null,
      leaderboard: [],
      groupName: student?.group_name || null,
      motivation: "No group assigned yet.",
    };
  }

  const fullLeaderboard = await listLeaderboardByGroup(student.group_id, null);
  const rank = fullLeaderboard.findIndex((member) => Number(member.id) === Number(userId)) + 1;

  return {
    score: student.total_score || 0,
    rank: rank || null,
    leaderboard: fullLeaderboard.slice(0, 10),
    groupName: student.group_name,
    motivation:
      rank === 1
        ? "You are leading your group. Keep the pace."
        : rank > 1
          ? `You are rank #${rank}. A few more repetitions can move you up.`
          : "Start recording progress to enter the group ranking.",
  };
}

async function getTeacherCompetition(teacherId) {
  const studentsResult = await db.query(
    `${scoreSelect}
     WHERE u.role = 'student' AND u.teacher_id = $1
     ORDER BY total_score DESC, weekly_progress DESC, u.name ASC`,
    [teacherId]
  );

  return studentsResult.rows;
}

module.exports = {
  listLeaderboardByGroup,
  getStudentCompetition,
  getTeacherCompetition,
};
