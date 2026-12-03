const jwt = require("jsonwebtoken");
const env = require("../config/env");
const AppError = require("../utils/AppError");

module.exports = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) throw new AppError(401, "Not authenticated");
  try {
    req.userId = jwt.verify(token, env.JWT_ACCESS_SECRET).sub;
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }
  next();
};