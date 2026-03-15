const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");
require("dotenv").config();

const databasePath = path.resolve(
  __dirname,
  "..",
  process.env.DATABASE_PATH || "data/quoran.sqlite"
);

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const sqlite = new DatabaseSync(databasePath);
sqlite.exec("PRAGMA foreign_keys = ON;");
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS memorization_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    surah_number INTEGER NOT NULL,
    ayah_number INTEGER NOT NULL,
    practiced_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_memorization_progress_user_practiced_at
    ON memorization_progress(user_id, practiced_at DESC);

  CREATE TABLE IF NOT EXISTS recordings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    surah_number INTEGER,
    ayah_number INTEGER,
    file_path TEXT NOT NULL,
    file_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_recordings_user_created_at
    ON recordings(user_id, created_at DESC);

  CREATE TABLE IF NOT EXISTS groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_groups_teacher_created_at
    ON groups(teacher_id, created_at DESC);
`);

function hasColumn(tableName, columnName) {
  const columns = sqlite.prepare(`PRAGMA table_info(${tableName})`).all();
  return columns.some((column) => column.name === columnName);
}

function ensureColumn(tableName, definition) {
  const columnName = definition.trim().split(/\s+/)[0];
  if (!hasColumn(tableName, columnName)) {
    sqlite.exec(`ALTER TABLE ${tableName} ADD COLUMN ${definition};`);
  }
}

function normalizeLogin(value, fallback) {
  const cleaned = String(value || fallback || "")
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, ".")
    .replace(/^\.+|\.+$/g, "")
    .replace(/\.{2,}/g, ".");

  return cleaned || fallback;
}

function getUniqueLogin(baseValue, userId) {
  const baseLogin = normalizeLogin(baseValue, `member.${userId}`);
  let candidate = baseLogin;
  let suffix = 1;

  while (true) {
    const existing = sqlite
      .prepare("SELECT id FROM users WHERE login = ? AND id != ? LIMIT 1")
      .get(candidate, userId);

    if (!existing) {
      return candidate;
    }

    suffix += 1;
    candidate = `${baseLogin}.${suffix}`;
  }
}

ensureColumn("users", "login TEXT");
ensureColumn("users", "role TEXT NOT NULL DEFAULT 'student'");
ensureColumn("users", "teacher_id INTEGER REFERENCES users(id) ON DELETE SET NULL");
ensureColumn("users", "group_id INTEGER REFERENCES groups(id) ON DELETE SET NULL");

sqlite.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_login ON users(login);");
sqlite.exec("CREATE INDEX IF NOT EXISTS idx_users_teacher_id ON users(teacher_id);");
sqlite.exec("CREATE INDEX IF NOT EXISTS idx_users_group_id ON users(group_id);");

const legacyUsers = sqlite.prepare("SELECT id, email, login FROM users").all();
for (const legacyUser of legacyUsers) {
  if (legacyUser.login) {
    continue;
  }

  const emailLogin = legacyUser.email?.split("@")[0];
  const uniqueLogin = getUniqueLogin(emailLogin, legacyUser.id);
  sqlite.prepare("UPDATE users SET login = ? WHERE id = ?").run(uniqueLogin, legacyUser.id);
}

function normalizeQuery(text) {
  return text.replace(/\$\d+/g, "?");
}

function isSelectLikeQuery(text) {
  return /^\s*(SELECT|PRAGMA|WITH)\b/i.test(text);
}

async function query(text, params = []) {
  const normalized = normalizeQuery(text);
  const statement = sqlite.prepare(normalized);

  if (/\bRETURNING\b/i.test(normalized)) {
    const row = statement.get(...params);
    return {
      rows: row ? [row] : [],
      rowCount: row ? 1 : 0,
    };
  }

  if (isSelectLikeQuery(normalized)) {
    const rows = statement.all(...params);
    return {
      rows,
      rowCount: rows.length,
    };
  }

  const result = statement.run(...params);
  return {
    rows: [],
    rowCount: Number(result?.changes || 0),
  };
}

const pool = {
  end: async () => {},
};

module.exports = {
  query,
  pool,
  databasePath,
};
