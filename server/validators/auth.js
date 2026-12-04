const { z } = require("zod");

const RESERVED = ["me", "admin", "api", "root", "support"];

const username = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_.]{3,20}$/, "3-20 chars: letters, digits, _ or .")
  .refine((u) => !RESERVED.includes(u), "Username not available");

const password = z
  .string()
  .min(8)
  .max(72)
  .regex(/[A-Z]/, "Need an uppercase letter")
  .regex(/\d/, "Need a digit")
  .regex(/[^A-Za-z0-9]/, "Need a special character");

exports.username = username;

exports.registerSchema = z
  .object({
    name: z.string().trim().min(1).max(50),
    username,
    email: z.string().trim().toLowerCase().email(),
    password,
  })
  .strict();

exports.loginSchema = z
  .object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(1),
  })
  .strict();