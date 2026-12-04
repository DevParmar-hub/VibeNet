const { z } = require("zod");
const { username } = require("./auth");

exports.updateMeSchema = z
  .object({
    name: z.string().trim().min(1).max(50).optional(),
    bio: z.string().trim().max(160).optional(),
    username: username.optional(),
  })
  .strict();