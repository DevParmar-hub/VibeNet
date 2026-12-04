const { ZodError } = require("zod");
const AppError = require("../utils/AppError");

exports.notFound = (req, res, next) => next(new AppError(404, "Route not found"));

exports.errorHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: "Validation failed",
      errors: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "field";
    return res.status(409).json({ message: `${field} already in use` });
  }
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid id" });
  if (err.name === "MulterError") {
    const message = err.code === "LIMIT_FILE_SIZE" ? "Image too large (max 3 MB)" : err.message;
    return res.status(400).json({ message });
  }
  if (err.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid JSON" });
    if (err.http_code) {
    console.error("Cloudinary error:", err.http_code, err.message);
    return res.status(502).json({ message: "Image upload failed, try again" });
  }
  if (err instanceof AppError) return res.status(err.status).json({ message: err.message });
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
};