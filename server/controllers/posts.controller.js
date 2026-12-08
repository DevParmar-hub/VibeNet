const Post = require("../models/Post");
const AppError = require("../utils/AppError");
const User = require("../models/User");
const { isObjectId } = require("../utils/ids");
const { serializePost, serializeComment } = require("../utils/serializers");
const { AUTHOR_FIELDS, listPosts, loadPost } = require("../services/posts.service");

exports.feed = async (req, res) => {
  let filter = {};
  const { scope } = req.query;
  if (scope === "following") {
    const me = await User.findById(req.userId).select("following").lean();
    if (!me) throw new AppError(401, "User no longer exists");
    filter = { author: { $in: [...me.following, me._id] } };
  } else if (scope !== undefined && scope !== "all") {
    throw new AppError(400, "scope must be 'all' or 'following'");
  }
  res.json(await listPosts(filter, req.query, req.userId));
};

exports.create = async (req, res) => {
  const text = req.body.text ?? "";
  const image = req.file?.path ?? "";
  if (!text && !image) throw new AppError(400, "A post needs text or an image");
  const post = await Post.create({ author: req.userId, text, image });
  await post.populate("author", AUTHOR_FIELDS);
  res.status(201).json({ post: serializePost(post.toObject(), req.userId) });
};

exports.getOne = async (req, res) => {
  const post = await loadPost(req.params.id);
  res.json({ post: serializePost(post, req.userId, { withComments: true }) });
};

exports.remove = async (req, res) => {
  const { id } = req.params;
  if (!isObjectId(id)) throw new AppError(404, "Post not found");
  const post = await Post.findById(id).select("author");
  if (!post) throw new AppError(404, "Post not found");
  if (String(post.author) !== req.userId) throw new AppError(403, "Not your post");
  await post.deleteOne();
  res.status(204).end();
};

exports.toggleLike = async (req, res) => {
  const { id } = req.params;
  if (!isObjectId(id)) throw new AppError(404, "Post not found");

  // Step 1: if I already like it, remove my like (atomic).
  let post = await Post.findOneAndUpdate(
    { _id: id, likes: req.userId },
    { $pull: { likes: req.userId } },
    { new: true }
  )
    .select("likes")
    .lean();
  let liked = false;

  // Step 2: otherwise add it. $addToSet can never create a duplicate.
  if (!post) {
    post = await Post.findByIdAndUpdate(id, { $addToSet: { likes: req.userId } }, { new: true })
      .select("likes")
      .lean();
    if (!post) throw new AppError(404, "Post not found");
    liked = true;
  }
  res.json({ liked, likesCount: post.likes.length });
};

exports.addComment = async (req, res) => {
  const { id } = req.params;
  if (!isObjectId(id)) throw new AppError(404, "Post not found");
  const updated = await Post.findByIdAndUpdate(
    id,
    { $push: { comments: { author: req.userId, text: req.body.text } } },
    { new: true, runValidators: true }
  );
  if (!updated) throw new AppError(404, "Post not found");
  await updated.populate("comments.author", AUTHOR_FIELDS);
  const comment = updated.comments[updated.comments.length - 1];
  res.status(201).json({ comment: serializeComment(comment) });
};