const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const env = require("./config/env");
const { notFound, errorHandler } = require("./middleware/error");

const app = express();
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.get("/health", (req, res) => res.json({ status: "ok" }));
app.use("/api", require("./routes"));
app.use(notFound);
app.use(errorHandler);

module.exports = app;