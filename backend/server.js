const path = require("path");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const quranRoutes = require("./routes/quranRoutes");
const progressRoutes = require("./routes/progressRoutes");
const recordingRoutes = require("./routes/recordingRoutes");
const recitationRoutes = require("./routes/recitationRoutes");
const teacherRoutes = require("./routes/teacherRoutes");

const app = express();
const port = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/quran", quranRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/recordings", recordingRoutes);
app.use("/api/recitation", recitationRoutes);
app.use("/api/teacher", teacherRoutes);

app.use((error, _req, res, _next) => {
  const status = error.message === "Only audio uploads are allowed." ? 400 : 500;
  res.status(status).json({
    message: error.message || "Unexpected server error.",
  });
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
