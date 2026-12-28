import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

// Auth.js reads AUTH_* itself. Accept the NEXTAUTH_* names from the brief too.
if (!process.env.AUTH_SECRET && process.env.NEXTAUTH_SECRET) {
  process.env.AUTH_SECRET = process.env.NEXTAUTH_SECRET;
}
if (!process.env.AUTH_URL && process.env.NEXTAUTH_URL) {
  process.env.AUTH_URL = process.env.NEXTAUTH_URL;
}
if (!process.env.NEXTAUTH_SECRET && process.env.AUTH_SECRET) {
  process.env.NEXTAUTH_SECRET = process.env.AUTH_SECRET;
}
if (!process.env.NEXTAUTH_URL && process.env.AUTH_URL) {
  process.env.NEXTAUTH_URL = process.env.AUTH_URL;
}

export const env = createEnv({
  server: {
    AUTH_SECRET: z.string().min(16),
    AUTH_URL: z.string().url().optional(),
    // Optional bootstrap account for `pnpm db:seed` only. Real accounts
    // register in the app and live in the User table.
    AUTH_EMAIL: z.string().email().optional(),
    AUTH_PASSWORD: z.string().min(8).optional(),
    AUTH_NAME: z.string().min(1).default("MD Imran"),
    DATABASE_URL: z.string().url(),
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
  },
  client: {},
  runtimeEnv: {
    AUTH_SECRET: process.env.AUTH_SECRET,
    AUTH_URL: process.env.AUTH_URL,
    AUTH_EMAIL: process.env.AUTH_EMAIL,
    AUTH_PASSWORD: process.env.AUTH_PASSWORD,
    AUTH_NAME: process.env.AUTH_NAME,
    DATABASE_URL: process.env.DATABASE_URL,
    NODE_ENV: process.env.NODE_ENV,
  },
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  emptyStringAsUndefined: true,
});
