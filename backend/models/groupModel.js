const db = require("../config/db");

async function createGroup({ teacherId, name, description = "" }) {
  const result = await db.query(
    `INSERT INTO groups (teacher_id, name, description)
     VALUES ($1, $2, $3)
     RETURNING id, teacher_id, name, description, created_at`,
    [teacherId, name, description]
  );

  return result.rows[0];
}

async function listTeacherGroups(teacherId) {
  const result = await db.query(
    `SELECT
        g.id,
        g.teacher_id,
        g.name,
        g.description,
        g.created_at,
        COUNT(u.id) AS student_count
     FROM groups g
     LEFT JOIN users u ON u.group_id = g.id AND u.role = 'student'
     WHERE g.teacher_id = $1
     GROUP BY g.id, g.teacher_id, g.name, g.description, g.created_at
     ORDER BY g.created_at DESC`,
    [teacherId]
  );

  return result.rows;
}

async function findTeacherGroup(groupId, teacherId) {
  const result = await db.query(
    `SELECT id, teacher_id, name, description, created_at
     FROM groups
     WHERE id = $1 AND teacher_id = $2`,
    [groupId, teacherId]
  );

  return result.rows[0];
}

module.exports = {
  createGroup,
  listTeacherGroups,
  findTeacherGroup,
};
