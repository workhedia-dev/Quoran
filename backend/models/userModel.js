const db = require("../config/db");

async function createUser({
  name,
  login,
  email,
  passwordHash,
  role = "student",
  teacherId = null,
  groupId = null,
}) {
  const result = await db.query(
    `INSERT INTO users (name, login, email, password, role, teacher_id, group_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, name, login, email, role, teacher_id, group_id, created_at`,
    [name, login, email, passwordHash, role, teacherId, groupId]
  );

  return result.rows[0];
}

async function findUserByIdentifier(identifier) {
  const normalizedIdentifier = String(identifier || "").toLowerCase();
  const result = await db.query(
    `SELECT
        u.id,
        u.name,
        u.login,
        u.email,
        u.password,
        u.role,
        u.teacher_id,
        u.group_id,
        u.created_at,
        g.name AS group_name,
        t.name AS teacher_name,
        t.login AS teacher_login
     FROM users u
     LEFT JOIN groups g ON g.id = u.group_id
     LEFT JOIN users t ON t.id = u.teacher_id
     WHERE LOWER(u.login) = $1 OR LOWER(u.email) = $1
     LIMIT 1`,
    [normalizedIdentifier]
  );

  return result.rows[0];
}

async function findUserByEmail(email) {
  const result = await db.query(
    `SELECT id, name, login, email, password, role, teacher_id, group_id, created_at
     FROM users
     WHERE LOWER(email) = $1`,
    [String(email || "").toLowerCase()]
  );

  return result.rows[0];
}

async function findUserByLogin(login) {
  const result = await db.query(
    `SELECT id, name, login, email, password, role, teacher_id, group_id, created_at
     FROM users
     WHERE LOWER(login) = $1`,
    [String(login || "").toLowerCase()]
  );

  return result.rows[0];
}

async function findUserById(id) {
  const result = await db.query(
    `SELECT
        u.id,
        u.name,
        u.login,
        u.email,
        u.role,
        u.teacher_id,
        u.group_id,
        u.created_at,
        g.name AS group_name,
        t.name AS teacher_name,
        t.login AS teacher_login
     FROM users u
     LEFT JOIN groups g ON g.id = u.group_id
     LEFT JOIN users t ON t.id = u.teacher_id
     WHERE u.id = $1`,
    [id]
  );

  return result.rows[0];
}

async function listTeacherStudents(teacherId) {
  const result = await db.query(
    `SELECT
        u.id,
        u.name,
        u.login,
        u.email,
        u.role,
        u.group_id,
        u.created_at,
        g.name AS group_name
     FROM users u
     LEFT JOIN groups g ON g.id = u.group_id
     WHERE u.teacher_id = $1
       AND u.role = 'student'
     ORDER BY u.name ASC`,
    [teacherId]
  );

  return result.rows;
}

module.exports = {
  createUser,
  findUserByIdentifier,
  findUserByEmail,
  findUserByLogin,
  findUserById,
  listTeacherStudents,
};
