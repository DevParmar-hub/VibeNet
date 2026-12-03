const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const env = require("../config/env");
const validate = require("../middleware/validate");
const requireAuth = require("../middleware/auth");
const { registerSchema, loginSchema } = require("../validators/auth");
const c = require("../controllers/auth.controller");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.NODE_ENV === "test",
});

router.post("/register", authLimiter, validate(registerSchema), c.register);
router.post("/login", authLimiter, validate(loginSchema), c.login);
router.post("/refresh", c.refresh);
router.post("/logout", c.logout);
router.get("/me", requireAuth, c.me);

module.exports = router;