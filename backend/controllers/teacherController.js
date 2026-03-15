const bcrypt = require("bcryptjs");
const userModel = require("../models/userModel");
const groupModel = require("../models/groupModel");

function normalizeLogin(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9._-]+/g, ".")
    .replace(/^\.+|\.+$/g, "")
    .replace(/\.{2,}/g, ".");
}

function createSyntheticEmail(login) {
  return `${login}@members.quoran.local`;
}

async function createGroup(req, res) {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Group name is required." });
    }

    const group = await groupModel.createGroup({
      teacherId: req.user.id,
      name,
      description: description || "",
    });

    return res.status(201).json({ group });
  } catch (error) {
    return res.status(500).json({ message: "Unable to create group.", error: error.message });
  }
}

async function createStudent(req, res) {
  try {
    const { name, login, password, groupId } = req.body;
    const normalizedLogin = normalizeLogin(login);

    if (!name || !normalizedLogin || !password) {
      return res.status(400).json({ message: "Name, login, and password are required." });
    }

    const existingUser = await userModel.findUserByIdentifier(normalizedLogin);
    if (existingUser) {
      return res.status(409).json({ message: "That login is already in use." });
    }

    let resolvedGroupId = null;
    if (groupId) {
      const group = await groupModel.findTeacherGroup(Number(groupId), req.user.id);
      if (!group) {
        return res.status(404).json({ message: "Group not found for this teacher." });
      }
      resolvedGroupId = group.id;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const student = await userModel.createUser({
      name,
      login: normalizedLogin,
      email: createSyntheticEmail(normalizedLogin),
      passwordHash,
      role: "student",
      teacherId: req.user.id,
      groupId: resolvedGroupId,
    });

    return res.status(201).json({ student });
  } catch (error) {
    return res.status(500).json({ message: "Unable to create student account.", error: error.message });
  }
}

module.exports = {
  createGroup,
  createStudent,
};
