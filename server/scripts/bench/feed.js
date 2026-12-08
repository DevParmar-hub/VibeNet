import http from "k6/http";
import { check } from "k6";

const BASE = __ENV.BASE_URL || "http://host.docker.internal:5000";
const SCOPE = __ENV.SCOPE || "following";
const TOKENS = 8;

export const options = {
  scenarios: {
    ramp: {
      executor: "ramping-vus",
      startVUs: 1,
      stages: [
        { duration: "20s", target: 20 },
        { duration: "40s", target: 50 },
        { duration: "20s", target: 0 },
      ],
    },
  },
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<500"],
  },
};

export function setup() {
  const tokens = [];
  for (let i = 0; i < TOKENS; i++) {
    const res = http.post(
      `${BASE}/api/auth/login`,
      JSON.stringify({ email: `seed_user_${i}@example.com`, password: "Passw0rd!" }),
      { headers: { "Content-Type": "application/json" } }
    );
    check(res, { "login ok": (r) => r.status === 200 });
    tokens.push(res.json("accessToken"));
  }
  return { tokens };
}

export default function (data) {
  const token = data.tokens[Math.floor(Math.random() * data.tokens.length)];
  const headers = { Authorization: `Bearer ${token}` };
  const first = http.get(`${BASE}/api/posts?scope=${SCOPE}&limit=20`, { headers });
  check(first, { "feed 200": (r) => r.status === 200 });
  const cursor = first.json("nextCursor");
  if (cursor) {
    const next = http.get(`${BASE}/api/posts?scope=${SCOPE}&limit=20&cursor=${cursor}`, { headers });
    check(next, { "page 2 200": (r) => r.status === 200 });
  }
}