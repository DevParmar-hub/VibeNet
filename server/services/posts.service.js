const Post = require("../models/Post");
const AppError = require("../utils/AppError");
const { isObjectId } = require("../utils/ids");
const { parsePage } = require("../utils/pagination");
const { serializePost } = require("../utils/serializers");

const AUTHOR_FIELDS = "username name userImg";

async function listPosts(baseFilter, query, viewerId) {
  const { limit, cursor } = parsePage(query);
  const filter = cursor ? { ...baseFilter, _id: { $lt: cursor } } : baseFilter;
  const rows = await Post.find(filter)
    .sort({ _id: -1 })
    .limit(limit + 1)
    .populate("author", AUTHOR_FIELDS)
    .lean();
  const hasMore = rows.length > limit;
  const page = hasMore ? rows.slice(0, limit) : rows;
  return {
    posts: page.map((p) => serializePost(p, viewerId)),
    nextCursor: hasMore ? String(page[page.length - 1]._id) : null,
  };
}

async function loadPost(id) {
  if (!isObjectId(id)) throw new AppError(404, "Post not found");
  const post = await Post.findById(id)
    .populate("author", AUTHOR_FIELDS)
    .populate("comments.author", AUTHOR_FIELDS)
    .lean();
  if (!post) throw new AppError(404, "Post not found");
  return post;
}

module.exports = { AUTHOR_FIELDS, listPosts, loadPost };