const jwt = require("jsonwebtoken");
const env = require("../config/env");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const { signAccess, signRefresh } = require("../utils/tokens");

const prod = env.NODE_ENV === "production";
const clearOpts = {
  httpOnly: true,
  secure: prod,
  sameSite: prod ? "none" : "lax",
  path: "/api/auth",
};
const cookieOpts = { ...clearOpts, maxAge: 7 * 24 * 60 * 60 * 1000 };

const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  username: u.username,
  email: u.email,
  bio: u.bio,
  userImg: u.userImg,
  followersCount: u.followers.length,
  followingCount: u.following.length,
});

function startSession(res, user, status = 200) {
  res.cookie("refreshToken", signRefresh(user, user.tokenVersion ?? 0), cookieOpts);
  res.status(status).json({ accessToken: signAccess(user), user: publicUser(user) });
}

exports.register = async (req, res) => {
  const user = await User.create(req.body);
  startSession(res, user, 201);
};

exports.login = async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select("+password +tokenVersion");
  const ok = user && (await user.comparePassword(req.body.password));
  if (!ok) throw new AppError(401, "Invalid email or password");
  startSession(res, user);
};

exports.refresh = async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) throw new AppError(401, "No refresh token");
  let payload;
  try {
    payload = jwt.verify(token, env.JWT_REFRESH_SECRET);
  } catch {
    throw new AppError(401, "Invalid refresh token");
  }
  const user = await User.findById(payload.sub).select("+tokenVersion");
  if (!user || user.tokenVersion !== payload.v) throw new AppError(401, "Session expired");
  startSession(res, user);
};

exports.logout = async (req, res) => {
  const token = req.cookies.refreshToken;
  if (token) {
    try {
      const p = jwt.verify(token, env.JWT_REFRESH_SECRET);
      await User.updateOne({ _id: p.sub }, { $inc: { tokenVersion: 1 } });
    } catch {
      /* token already invalid, nothing to revoke */
    }
  }
  res.clearCookie("refreshToken", clearOpts);
  res.status(204).end();
};

exports.me = async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw new AppError(401, "User no longer exists");
  res.json({ user: publicUser(user) });
};