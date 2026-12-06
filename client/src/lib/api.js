const BASE = import.meta.env.VITE_API_URL ?? (import.meta.env.PROD ? "" : "http://localhost:5000");

let accessToken = null;
let refreshing = null;
let onSessionLost = () => {};

export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export const setAccessToken = (token) => {
  accessToken = token;
};
export const setOnSessionLost = (fn) => {
  onSessionLost = fn;
};

export const errorText = (err) =>
  err?.errors?.length
    ? err.errors.map((e) => e.message).join(" · ")
    : err?.message || "Something went wrong";

function send(path, { method = "GET", body } = {}) {
  const isForm = body instanceof FormData;
  const headers = {};
  if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  return fetch(`${BASE}${path}`, {
    method,
    headers,
    credentials: "include",
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });
}

async function parse(res) {
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.message || "Request failed", data.errors);
  return data;
}

// Single-flight: if five requests hit 401 together, only one refresh call is made.
export function refreshSession() {
  if (!refreshing) {
    refreshing = send("/api/auth/refresh", { method: "POST" })
      .then(parse)
      .then((data) => {
        accessToken = data.accessToken;
        return data;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

async function request(path, options) {
  let res = await send(path, options);
  if (res.status === 401 && !path.startsWith("/api/auth/")) {
    try {
      await refreshSession();
    } catch {
      accessToken = null;
      onSessionLost();
      throw new ApiError(401, "Session expired, please log in again");
    }
    res = await send(path, options); // retry exactly once
  }
  return parse(res);
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body }),
  patch: (path, body) => request(path, { method: "PATCH", body }),
  delete: (path) => request(path, { method: "DELETE" }),
};