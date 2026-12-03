const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../app");
const User = require("../models/User");

let mongod;
beforeAll(async () => {
  mongod = await MongoMemoryServer.create({
    instance: { launchTimeout: 120000 },
  });
  await mongoose.connect(mongod.getUri());
}, 180000);
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});
afterEach(async () => {
  await User.deleteMany({});
});

const valid = { name: "Dev", username: "dev_p", email: "Dev@Example.com", password: "Passw0rd!" };

test("register returns token + user, never the password, email lowercased", async () => {
  const res = await request(app).post("/api/auth/register").send(valid);
  expect(res.status).toBe(201);
  expect(res.body.accessToken).toBeDefined();
  expect(res.body.user.password).toBeUndefined();
  expect(res.body.user.email).toBe("dev@example.com");
});

test("register rejects unknown fields (mass assignment)", async () => {
  const res = await request(app).post("/api/auth/register").send({ ...valid, followers: ["x"] });
  expect(res.status).toBe(400);
});

test("duplicate email returns 409", async () => {
  await request(app).post("/api/auth/register").send(valid);
  const res = await request(app).post("/api/auth/register").send({ ...valid, username: "other" });
  expect(res.status).toBe(409);
});

test("wrong password and unknown email give same error", async () => {
  await request(app).post("/api/auth/register").send(valid);
  const wrongPass = await request(app)
    .post("/api/auth/login")
    .send({ email: "dev@example.com", password: "WrongPass1!" });
  const noUser = await request(app)
    .post("/api/auth/login")
    .send({ email: "nobody@example.com", password: "Passw0rd!" });
  expect(wrongPass.status).toBe(401);
  expect(noUser.status).toBe(401);
  expect(wrongPass.body.message).toBe(noUser.body.message);
});

test("/me needs a token", async () => {
  const noToken = await request(app).get("/api/auth/me");
  expect(noToken.status).toBe(401);

  const reg = await request(app).post("/api/auth/register").send(valid);
  const res = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${reg.body.accessToken}`);
  expect(res.status).toBe(200);
  expect(res.body.user.username).toBe("dev_p");
});

test("refresh with cookie returns new access token", async () => {
  const agent = request.agent(app); // agent keeps cookies like a browser
  await agent.post("/api/auth/register").send(valid);
  const res = await agent.post("/api/auth/refresh");
  expect(res.status).toBe(200);
  expect(res.body.accessToken).toBeDefined();
});

test("old refresh cookie is dead after logout", async () => {
  const agent = request.agent(app);
  const reg = await agent.post("/api/auth/register").send(valid);
  const oldCookie = reg.headers["set-cookie"][0].split(";")[0]; // save it

  const out = await agent.post("/api/auth/logout");
  expect(out.status).toBe(204);

  // replay the saved cookie by hand: must be rejected
  const res = await request(app).post("/api/auth/refresh").set("Cookie", oldCookie);
  expect(res.status).toBe(401);
});

test("weak password returns 400 with useful error", async () => {
  const res = await request(app)
    .post("/api/auth/register")
    .send({ ...valid, password: "weak" });
  expect(res.status).toBe(400);
  expect(JSON.stringify(res.body.errors)).toContain("password");
});