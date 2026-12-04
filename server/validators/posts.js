const { z } = require("zod");

exports.createPostSchema = z.object({ text: z.string().trim().max(500).optional() }).strict();
exports.commentSchema = z.object({ text: z.string().trim().min(1).max(500) }).strict();