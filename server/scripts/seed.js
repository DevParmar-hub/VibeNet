const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const uri = process.env.SEED_URI;
if (!uri) {
  console.error("Set SEED_URI, e.g. mongodb://127.0.0.1:27018/vibenet_bench");
  process.exit(1);
}
const dbName = new URL(uri).pathname.replace("/", "");
if (!dbName.endsWith("_bench")) {
  console.error(`Refusing to run: database name "${dbName}" must end with "_bench"`);
  process.exit(1);
}

const USERS = Number(process.env.USERS || 10000);
const POSTS = Number(process.env.POSTS || 100000);
const FOLLOWS = Number(process.env.FOLLOWS || 50);
const BENCH_USERS = 10; // seed_user_0..9 follow many people, to stress the feed query
const BENCH_FOLLOWS = Number(process.env.BENCH_FOLLOWS || 500);
const { ObjectId } = mongoose.Types;

const rand = (n) => Math.floor(Math.random() * n);

async function insertInBatches(collection, docs, size = 5000) {
  for (let i = 0; i < docs.length; i += size) {
    await collection.insertMany(docs.slice(i, i + size), { ordered: false });
  }
}

async function main() {
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  await db.dropDatabase();

  const password = await bcrypt.hash("Passw0rd!", 12); // hashed once, reused for every seeded user

  const ids = Array.from({ length: USERS }, () => new ObjectId());
  const following = ids.map(() => []);
  const followers = ids.map(() => []);
  for (let i = 0; i < USERS; i++) {
    const want = Math.min(i < BENCH_USERS ? BENCH_FOLLOWS : FOLLOWS, USERS - 1);
    const picked = new Set();
    while (picked.size < want) {
      const j = rand(USERS);
      if (j !== i) picked.add(j);
    }
    for (const j of picked) {
      following[i].push(ids[j]);
      followers[j].push(ids[i]);
    }
  }

  const now = Date.now();
  const users = ids.map((_id, i) => ({
    _id,
    name: `Seed User ${i}`,
    username: `seed_user_${i}`,
    email: `seed_user_${i}@example.com`,
    password,
    bio: "",
    userImg: "",
    followers: followers[i],
    following: following[i],
    tokenVersion: 0,
    createdAt: new Date(now),
    updatedAt: new Date(now),
    __v: 0,
  }));
  await insertInBatches(db.collection("users"), users);

  const posts = Array.from({ length: POSTS }, (_, i) => {
    const at = new Date(now - (POSTS - i) * 1000);
    return {
      _id: new ObjectId(),
      author: ids[rand(USERS)],
      text: `seed post ${i}`,
      image: "",
      likes: [],
      comments: [],
      createdAt: at,
      updatedAt: at,
      __v: 0,
    };
  });
  await insertInBatches(db.collection("posts"), posts);

  await db.collection("users").createIndex({ username: 1 }, { unique: true });
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  await db.collection("posts").createIndex({ author: 1, _id: -1 });

  console.log(`Seeded ${USERS} users and ${POSTS} posts into ${dbName}`);
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});