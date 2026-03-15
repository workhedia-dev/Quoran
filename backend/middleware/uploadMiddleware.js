const fs = require("fs");
const path = require("path");
const multer = require("multer");

const uploadDirectory = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDirectory),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, "-").toLowerCase();
    const uniqueName = `${req.user.id}-${Date.now()}-${safeName}`;
    cb(null, uniqueName);
  },
});

const audioOnly = (_req, file, cb) => {
  if (file.mimetype.startsWith("audio/")) {
    cb(null, true);
    return;
  }

  cb(new Error("Only audio uploads are allowed."));
};

module.exports = multer({
  storage,
  fileFilter: audioOnly,
  limits: {
    fileSize: 15 * 1024 * 1024,
  },
});
