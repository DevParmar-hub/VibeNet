const path = require("path");
const fs = require("fs");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const env = require("./config/env");
const { notFound, errorHandler } = require("./middleware/error");

const app = express();

// Behind a reverse proxy (Render, Caddy) the real client IP arrives in X-Forwarded-For.
if (env.NODE_ENV === "production") app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        "img-src": ["'self'", "data:", "blob:", "https://res.cloudinary.com"],
        "upgrade-insecure-requests": null,
      },
    },
  })
);
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.get("/health", (req, res) => res.json({ status: "ok" }));
app.use("/api", require("./routes"));

// In production the built React app lives in ./public, same origin as the API.
const publicDir = path.join(__dirname, "public");
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
  app.get(/^\/(?!api\/).*/, (req, res) => res.sendFile(path.join(publicDir, "index.html")));
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;