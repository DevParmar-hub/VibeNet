const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../cloudinary");
const AppError = require("../utils/AppError");

const storage = new CloudinaryStorage({
  cloudinary,
  params: { folder: "vibenet", allowed_formats: ["jpg", "jpeg", "png", "webp"] },
});

module.exports = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const ok = ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
    cb(ok ? null : new AppError(400, "Only JPG, PNG or WebP images"), ok);
  },
});