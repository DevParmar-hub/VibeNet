const request = require("supertest");
const app = require("../app");
const db = require("./helpers/db");
const Post = require("../models/Post");

beforeAll(db.connect, 180000);
afterAll(db.disconnect);
afterEach(db.clear);

let n = 0;
async function signup() {
  n += 1;
  const res = await request(app).post("/api/auth/register").send({
    name: `User ${n}`,
    username: `user_${n}`,
    email: `user${n}@example.com`,
    password: "Passw0rd!",
  });
  return {
    id: res.body.user.id,
    username: res.body.user.username,
    headers: { Authorization: `Bearer ${res.body.accessToken}` },
  };
}
const post = (u, text = "hello") => request(app).post("/api/posts").set(u.headers).send({ text });

test("creating a post needs auth, and text or an image", async () => {
  const u = await signup();
  expect((await request(app).post("/api/posts").send({ text: "hi" })).status).toBe(401);
  expect((await request(app).post("/api/posts").set(u.headers).send({})).status).toBe(400);
  const res = await post(u, "first post");
  expect(res.status).toBe(201);
  expect(res.body.post.author.username).toBe(u.username);
  expect(res.body.post.author.email).toBeUndefined();
  expect(res.body.post.likedByMe).toBe(false);
});

test("feed paginates with a cursor, newest first, never repeating a post", async () => {
  const u = await signup();
  for (let i = 1; i <= 5; i++) await post(u, `post ${i}`);
  const page1 = await request(app).get("/api/posts?limit=2").set(u.headers);
  expect(page1.body.posts).toHaveLength(2);
  expect(page1.body.posts[0].text).toBe("post 5");
  expect(page1.body.nextCursor).toBeTruthy();
  const page2 = await request(app)
    .get(`/api/posts?limit=2&cursor=${page1.body.nextCursor}`)
    .set(u.headers);
  const page3 = await request(app)
    .get(`/api/posts?limit=2&cursor=${page2.body.nextCursor}`)
    .set(u.headers);
  expect(page3.body.posts).toHaveLength(1);
  expect(page3.body.nextCursor).toBeNull();
  const ids = [...page1.body.posts, ...page2.body.posts, ...page3.body.posts].map((p) => p.id);
  expect(new Set(ids).size).toBe(5);
});

test("like toggles, is per-user, and reflects likedByMe", async () => {
  const a = await signup();
  const b = await signup();
  const id = (await post(a)).body.post.id;
  let res = await request(app).post(`/api/posts/${id}/like`).set(a.headers);
  expect(res.body).toEqual({ liked: true, likesCount: 1 });
  res = await request(app).post(`/api/posts/${id}/like`).set(b.headers);
  expect(res.body.likesCount).toBe(2);
  res = await request(app).post(`/api/posts/${id}/like`).set(a.headers);
  expect(res.body).toEqual({ liked: false, likesCount: 1 });
  const feed = await request(app).get("/api/posts").set(b.headers);
  expect(feed.body.posts[0].likedByMe).toBe(true);
});

test("parallel likes from one user can never create duplicates", async () => {
  const a = await signup();
  const id = (await post(a)).body.post.id;
  await Promise.all(
    Array.from({ length: 6 }, () => request(app).post(`/api/posts/${id}/like`).set(a.headers))
  );
  const doc = await Post.findById(id);
  expect(doc.likes.length).toBeLessThanOrEqual(1);
});

test("only the author can delete a post", async () => {
  const a = await signup();
  const b = await signup();
  const id = (await post(a)).body.post.id;
  expect((await request(app).delete(`/api/posts/${id}`).set(b.headers)).status).toBe(403);
  expect((await request(app).delete(`/api/posts/${id}`).set(a.headers)).status).toBe(204);
  expect((await request(app).get(`/api/posts/${id}`).set(a.headers)).status).toBe(404);
});

test("comments carry the author, blank text is rejected, bad ids are 404", async () => {
  const a = await signup();
  const b = await signup();
  const id = (await post(a)).body.post.id;
  const res = await request(app).post(`/api/posts/${id}/comments`).set(b.headers).send({ text: "nice" });
  expect(res.status).toBe(201);
  expect(res.body.comment.author.username).toBe(b.username);
  const one = await request(app).get(`/api/posts/${id}`).set(a.headers);
  expect(one.body.post.comments).toHaveLength(1);
  expect(one.body.post.commentsCount).toBe(1);
  const blank = await request(app).post(`/api/posts/${id}/comments`).set(b.headers).send({ text: "   " });
  expect(blank.status).toBe(400);
  expect((await request(app).get("/api/posts/not-an-id").set(a.headers)).status).toBe(404);
});

test("follow is idempotent, self-follow is rejected, unfollow reverses it", async () => {
  const a = await signup();
  const b = await signup();
  const f1 = await request(app).post(`/api/users/${b.username}/follow`).set(a.headers);
  const f2 = await request(app).post(`/api/users/${b.username}/follow`).set(a.headers);
  expect(f1.body).toEqual({ following: true, followersCount: 1 });
  expect(f2.body.followersCount).toBe(1);
  expect((await request(app).post(`/api/users/${a.username}/follow`).set(a.headers)).status).toBe(400);
  const profile = await request(app).get(`/api/users/${b.username}`).set(a.headers);
  expect(profile.body.user.isFollowing).toBe(true);
  expect(profile.body.user.followersCount).toBe(1);
  const un = await request(app).delete(`/api/users/${b.username}/follow`).set(a.headers);
  expect(un.body).toEqual({ following: false, followersCount: 0 });
});

test("user list never leaks emails and excludes yourself", async () => {
  const a = await signup();
  const b = await signup();
  const list = await request(app).get("/api/users").set(a.headers);
  expect(list.body.users).toHaveLength(1);
  expect(list.body.users[0].username).toBe(b.username);
  expect(JSON.stringify(list.body)).not.toContain("@example.com");
});

test("renaming yourself updates the name on all your old posts (regression)", async () => {
  const a = await signup();
  await post(a, "written before the rename");
  const rename = await request(app).patch("/api/users/me").set(a.headers).send({ username: "brand_new" });
  expect(rename.status).toBe(200);
  const feed = await request(app).get("/api/posts").set(a.headers);
  expect(feed.body.posts[0].author.username).toBe("brand_new");
});

test("the username 'me' is reserved", async () => {
  const res = await request(app).post("/api/auth/register").send({
    name: "X", username: "me", email: "x@example.com", password: "Passw0rd!",
  });
  expect(res.status).toBe(400);
});

test("following feed shows followed users and yourself, not strangers", async () => {
  const me = await signup();
  const friend = await signup();
  const stranger = await signup();
  await post(friend, "from friend");
  await post(stranger, "from stranger");
  await post(me, "from me");
  await request(app).post(`/api/users/${friend.username}/follow`).set(me.headers);

  const res = await request(app).get("/api/posts?scope=following").set(me.headers);
  const texts = res.body.posts.map((p) => p.text);
  expect(texts).toContain("from friend");
  expect(texts).toContain("from me");
  expect(texts).not.toContain("from stranger");
});

test("an invalid feed scope is rejected", async () => {
  const me = await signup();
  const res = await request(app).get("/api/posts?scope=everything").set(me.headers);
  expect(res.status).toBe(400);
});