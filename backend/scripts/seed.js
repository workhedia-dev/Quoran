const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const db = require("../config/db");

const SAMPLE_AUDIO_BASE64 =
  "UklGRqQ+AABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YYA+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

async function upsertUser({ name, login, password, role, teacherId = null, groupId = null }) {
  const email = `${login}@members.quoran.local`;
  const passwordHash = await bcrypt.hash(password, 10);

  const existing = await db.query(`SELECT id FROM users WHERE login = $1`, [login]);
  if (existing.rows[0]) {
    const result = await db.query(
      `UPDATE users
       SET name = $1,
           email = $2,
           password = $3,
           role = $4,
           teacher_id = $5,
           group_id = $6
       WHERE login = $7
       RETURNING id, name, login, role, teacher_id, group_id`,
      [name, email, passwordHash, role, teacherId, groupId, login]
    );

    return result.rows[0];
  }

  const result = await db.query(
    `INSERT INTO users (name, login, email, password, role, teacher_id, group_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, name, login, role, teacher_id, group_id`,
    [name, login, email, passwordHash, role, teacherId, groupId]
  );

  return result.rows[0];
}

async function upsertGroup({ teacherId, name, description }) {
  const existing = await db.query(
    `SELECT id FROM groups WHERE teacher_id = $1 AND name = $2`,
    [teacherId, name]
  );

  if (existing.rows[0]) {
    const result = await db.query(
      `UPDATE groups
       SET description = $1
       WHERE id = $2
       RETURNING id, teacher_id, name, description, created_at`,
      [description, existing.rows[0].id]
    );

    return result.rows[0];
  }

  const result = await db.query(
    `INSERT INTO groups (teacher_id, name, description)
     VALUES ($1, $2, $3)
     RETURNING id, teacher_id, name, description, created_at`,
    [teacherId, name, description]
  );

  return result.rows[0];
}

function ensureSampleAudio() {
  const uploadsDir = path.join(__dirname, "..", "uploads");
  const sampleFileName = "sample-recitation.wav";
  const sampleFilePath = path.join(uploadsDir, sampleFileName);

  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  if (!fs.existsSync(sampleFilePath)) {
    fs.writeFileSync(sampleFilePath, Buffer.from(SAMPLE_AUDIO_BASE64, "base64"));
  }

  return {
    fileName: sampleFileName,
    filePath: `/uploads/${sampleFileName}`,
  };
}

async function seedStudentActivity(studentId, entries) {
  await db.query(`DELETE FROM memorization_progress WHERE user_id = $1`, [studentId]);
  await db.query(`DELETE FROM recordings WHERE user_id = $1`, [studentId]);

  for (const entry of entries.progress) {
    await db.query(
      `INSERT INTO memorization_progress (user_id, surah_number, ayah_number, practiced_at)
       VALUES ($1, $2, $3, $4)`,
      [studentId, entry.surahNumber, entry.ayahNumber, entry.practicedAt]
    );
  }

  for (const recording of entries.recordings) {
    await db.query(
      `INSERT INTO recordings (user_id, surah_number, ayah_number, file_path, file_name, mime_type)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [studentId, recording.surahNumber, recording.ayahNumber, recording.filePath, recording.fileName, recording.mimeType]
    );
  }
}

async function run() {
  try {
    const sampleAudio = ensureSampleAudio();
    const teacher = await upsertUser({
      name: "Prof Hatem",
      login: "prof.hatem",
      password: "prof1234",
      role: "teacher",
    });

    const morningGroup = await upsertGroup({
      teacherId: teacher.id,
      name: "Groupe Sabah",
      description: "Revision matinale et suivi journalier.",
    });

    const eveningGroup = await upsertGroup({
      teacherId: teacher.id,
      name: "Groupe Massa",
      description: "Memorisation du soir avec competition hebdomadaire.",
    });

    const students = [
      {
        name: "Sara Ben Ali",
        login: "sara.hifdh",
        password: "test1234",
        groupId: morningGroup.id,
        progress: [
          { surahNumber: 2, ayahNumber: 1, practicedAt: "2026-03-10T06:10:00Z" },
          { surahNumber: 2, ayahNumber: 2, practicedAt: "2026-03-11T06:20:00Z" },
          { surahNumber: 2, ayahNumber: 3, practicedAt: "2026-03-12T06:25:00Z" },
          { surahNumber: 67, ayahNumber: 1, practicedAt: "2026-03-14T06:30:00Z" },
          { surahNumber: 67, ayahNumber: 2, practicedAt: "2026-03-15T06:35:00Z" },
        ],
        recordings: [{ surahNumber: 67, ayahNumber: 2, ...sampleAudio, fileName: "sara-review.wav", mimeType: "audio/wav" }],
      },
      {
        name: "Omar Hachemi",
        login: "omar.nour",
        password: "test1234",
        groupId: morningGroup.id,
        progress: [
          { surahNumber: 18, ayahNumber: 1, practicedAt: "2026-03-09T18:00:00Z" },
          { surahNumber: 18, ayahNumber: 2, practicedAt: "2026-03-10T18:10:00Z" },
          { surahNumber: 18, ayahNumber: 3, practicedAt: "2026-03-11T18:15:00Z" },
          { surahNumber: 18, ayahNumber: 4, practicedAt: "2026-03-12T18:20:00Z" },
          { surahNumber: 18, ayahNumber: 5, practicedAt: "2026-03-13T18:25:00Z" },
          { surahNumber: 55, ayahNumber: 1, practicedAt: "2026-03-15T18:35:00Z" },
        ],
        recordings: [
          { surahNumber: 18, ayahNumber: 5, ...sampleAudio, fileName: "omar-kahf.wav", mimeType: "audio/wav" },
          { surahNumber: 55, ayahNumber: 1, ...sampleAudio, fileName: "omar-rahman.wav", mimeType: "audio/wav" },
        ],
      },
      {
        name: "Aya Rahma",
        login: "aya.rahma",
        password: "test1234",
        groupId: eveningGroup.id,
        progress: [
          { surahNumber: 36, ayahNumber: 58, practicedAt: "2026-03-10T19:00:00Z" },
          { surahNumber: 36, ayahNumber: 59, practicedAt: "2026-03-11T19:05:00Z" },
          { surahNumber: 36, ayahNumber: 60, practicedAt: "2026-03-12T19:10:00Z" },
          { surahNumber: 87, ayahNumber: 1, practicedAt: "2026-03-13T19:15:00Z" },
        ],
        recordings: [{ surahNumber: 87, ayahNumber: 1, ...sampleAudio, fileName: "aya-aala.wav", mimeType: "audio/wav" }],
      },
      {
        name: "Youssef Safi",
        login: "youssef.safi",
        password: "test1234",
        groupId: eveningGroup.id,
        progress: [
          { surahNumber: 112, ayahNumber: 1, practicedAt: "2026-03-11T20:00:00Z" },
          { surahNumber: 112, ayahNumber: 2, practicedAt: "2026-03-12T20:05:00Z" },
          { surahNumber: 112, ayahNumber: 3, practicedAt: "2026-03-13T20:10:00Z" },
          { surahNumber: 112, ayahNumber: 4, practicedAt: "2026-03-14T20:15:00Z" },
          { surahNumber: 113, ayahNumber: 1, practicedAt: "2026-03-15T20:20:00Z" },
        ],
        recordings: [],
      },
    ];

    for (const studentSeed of students) {
      const student = await upsertUser({
        name: studentSeed.name,
        login: studentSeed.login,
        password: studentSeed.password,
        role: "student",
        teacherId: teacher.id,
        groupId: studentSeed.groupId,
      });

      await seedStudentActivity(student.id, studentSeed);
    }

    console.log("Association seed complete.");
    console.log("Teacher login: prof.hatem / prof1234");
    console.log("Student login: sara.hifdh / test1234");
  } catch (error) {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    await db.pool.end();
  }
}

run();
