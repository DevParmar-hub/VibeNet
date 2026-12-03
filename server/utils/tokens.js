const jwt = require("jsonwebtoken");
const env = require("../config/env");

exports.signAccess = (user) =>
  jwt.sign({ sub: user.id }, env.JWT_ACCESS_SECRET, { expiresIn: "15m" });

exports.signRefresh = (user, version) =>
  jwt.sign({ sub: user.id, v: version }, env.JWT_REFRESH_SECRET, { expiresIn: "7d" });