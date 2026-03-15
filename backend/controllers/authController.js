const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");

function normalizeLogin(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9._-]+/g, ".")
    .replace(/^\.+|\.+$/g, "")
    .replace(/\.{2,}/g, ".");
}

function normalizeIdentifier(value) {
  const trimmed = String(value || "").toLowerCase().trim();
  return trimmed.includes("@") ? trimmed : normalizeLogin(trimmed);
}

function createSyntheticEmail(login) {
  return `${login}@members.quoran.local`;
}

function serializeUser(user) {
  return {
    id: user.id,
    name: user.name,
    login: user.login,
    email: user.email,
    role: user.role,
    teacher_id: user.teacher_id || null,
    teacher_name: user.teacher_name || null,
    teacher_login: user.teacher_login || null,
    group_id: user.group_id || null,
    group_name: user.group_name || null,
    created_at: user.created_at,
  };
}

function createToken(user) {
  return jwt.sign(
    {
      id: user.id,
      login: user.login,
      email: user.email,
      name: user.name,
      role: user.role,
      teacher_id: user.teacher_id || null,
      group_id: user.group_id || null,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

async function register(req, res) {
  try {
    const { name, login, password } = req.body;
    const normalizedLogin = normalizeLogin(login);

    if (!name || !normalizedLogin || !password) {
      return res.status(400).json({ message: "Name, login, and password are required." });
    }

    const existingUser = await userModel.findUserByIdentifier(normalizedLogin);
    if (existingUser) {
      return res.status(409).json({ message: "That login is already in use." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userModel.createUser({
      name,
      login: normalizedLogin,
      email: createSyntheticEmail(normalizedLogin),
      passwordHash,
      role: "teacher",
    });

    return res.status(201).json({
      user: serializeUser(user),
      token: createToken(user),
    });
  } catch (error) {
    return res.status(500).json({ message: "Registration failed.", error: error.message });
  }
}

async function login(req, res) {
  try {
    const identifier = normalizeIdentifier(req.body.login || req.body.email);
    const { password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ message: "Login and password are required." });
    }

    const user = await userModel.findUserByIdentifier(identifier);
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    return res.json({
      user: serializeUser(user),
      token: createToken(user),
    });
  } catch (error) {
    return res.status(500).json({ message: "Login failed.", error: error.message });
  }
}

async function me(req, res) {
  try {
    const user = await userModel.findUserById(req.user.id);
    return res.json({ user: serializeUser(user) });
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch user.", error: error.message });
  }
}

function logout(_req, res) {
  return res.json({ message: "Logout successful. Remove the token on the client." });
}

module.exports = {
  register,
  login,
  me,
  logout,
};
