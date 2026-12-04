const router = require("express").Router();
const requireAuth = require("../middleware/auth");
const validate = require("../middleware/validate");
const upload = require("../middleware/upload");
const { updateMeSchema } = require("../validators/users");
const c = require("../controllers/users.controller");

router.use(requireAuth);
router.get("/", c.list);
router.patch("/me", upload.single("avatar"), validate(updateMeSchema), c.updateMe);
router.get("/:username", c.getProfile);
router.get("/:username/posts", c.userPosts);
router.post("/:username/follow", c.follow);
router.delete("/:username/follow", c.unfollow);

module.exports = router;