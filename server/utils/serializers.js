const idOf = (x) => String(x);

const serializeAuthor = (a) =>
  a && a.username
    ? { id: idOf(a._id), username: a.username, name: a.name, userImg: a.userImg }
    : null;

const serializeComment = (c) => ({
  id: idOf(c._id),
  text: c.text,
  createdAt: c.createdAt,
  author: serializeAuthor(c.author),
});

const serializePost = (p, viewerId, { withComments = false } = {}) => {
  const out = {
    id: idOf(p._id),
    text: p.text,
    image: p.image,
    createdAt: p.createdAt,
    author: serializeAuthor(p.author),
    likesCount: p.likes.length,
    likedByMe: p.likes.some((u) => idOf(u) === viewerId),
    commentsCount: p.comments.length,
  };
  if (withComments) out.comments = p.comments.map(serializeComment);
  return out;
};

const serializeSelf = (u) => ({
  id: u.id,
  name: u.name,
  username: u.username,
  email: u.email,
  bio: u.bio,
  userImg: u.userImg,
  followersCount: u.followers.length,
  followingCount: u.following.length,
});

module.exports = { serializeAuthor, serializeComment, serializePost, serializeSelf };