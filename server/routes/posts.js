const router = require("express").Router();
const requireAuth = require("../middleware/auth");
const validate = require("../middleware/validate");
const upload = require("../middleware/upload");
const { createPostSchema, commentSchema } = require("../validators/posts");
const c = require("../controllers/posts.controller");

router.use(requireAuth);
router.get("/", c.feed);
router.post("/", upload.single("image"), validate(createPostSchema), c.create);
router.get("/:id", c.getOne);
router.delete("/:id", c.remove);
router.post("/:id/like", c.toggleLike);
router.post("/:id/comments", validate(commentSchema), c.addComment);

module.exports = router;