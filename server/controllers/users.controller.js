const User = require("../models/User");
const Post = require("../models/Post");
const AppError = require("../utils/AppError");
const { serializeSelf } = require("../utils/serializers");
const { listPosts } = require("../services/posts.service");

const same = (a, b) => String(a) === String(b);

async function findByUsername(username, fields) {
  const user = await User.findOne({ username: username.toLowerCase() }).select(fields).lean();
  if (!user) throw new AppError(404, "User not found");
  return user;
}

exports.list = async (req, res) => {
  const users = await User.find({ _id: { $ne: req.userId } })
    .select("username name bio userImg followers")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.json({
    users: users.map((u) => ({
      id: String(u._id),
      username: u.username,
      name: u.name,
      bio: u.bio,
      userImg: u.userImg,
      followersCount: u.followers.length,
      isFollowing: u.followers.some((f) => same(f, req.userId)),
    })),
  });
};

exports.getProfile = async (req, res) => {
  const user = await findByUsername(req.params.username, "username name bio userImg followers following");
  const postsCount = await Post.countDocuments({ author: user._id });
  res.json({
    user: {
      id: String(user._id),
      username: user.username,
      name: user.name,
      bio: user.bio,
      userImg: user.userImg,
      followersCount: user.followers.length,
      followingCount: user.following.length,
      postsCount,
      isFollowing: user.followers.some((f) => same(f, req.userId)),
      isMe: same(user._id, req.userId),
    },
  });
};

exports.userPosts = async (req, res) => {
  const user = await findByUsername(req.params.username, "_id");
  res.json(await listPosts({ author: user._id }, req.query, req.userId));
};

exports.updateMe = async (req, res) => {
  const update = { ...req.body };
  if (req.file) update.userImg = req.file.path;
  if (Object.keys(update).length === 0) throw new AppError(400, "Nothing to update");
  const user = await User.findByIdAndUpdate(
    req.userId,
    { $set: update },
    { new: true, runValidators: true }
  );
  if (!user) throw new AppError(401, "User no longer exists");
  res.json({ user: serializeSelf(user) });
};

async function findTarget(req) {
  const target = await findByUsername(req.params.username, "_id");
  if (same(target._id, req.userId)) throw new AppError(400, "You cannot follow yourself");
  return target;
}

exports.follow = async (req, res) => {
  const target = await findTarget(req);
  const [updatedTarget] = await Promise.all([
    User.findByIdAndUpdate(target._id, { $addToSet: { followers: req.userId } }, { new: true })
      .select("followers")
      .lean(),
    User.updateOne({ _id: req.userId }, { $addToSet: { following: target._id } }),
  ]);
  res.json({ following: true, followersCount: updatedTarget.followers.length });
};

exports.unfollow = async (req, res) => {
  const target = await findTarget(req);
  const [updatedTarget] = await Promise.all([
    User.findByIdAndUpdate(target._id, { $pull: { followers: req.userId } }, { new: true })
      .select("followers")
      .lean(),
    User.updateOne({ _id: req.userId }, { $pull: { following: target._id } }),
  ]);
  res.json({ following: false, followersCount: updatedTarget.followers.length });
};