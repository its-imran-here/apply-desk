import { timingSafeEqual } from "node:crypto";

import bcrypt from "bcryptjs";

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) {
    timingSafeEqual(a, a);
    return false;
  }
  return timingSafeEqual(a, b);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export function isBcryptHash(value: string): boolean {
  return (
    value.startsWith("$2a$") ||
    value.startsWith("$2b$") ||
    value.startsWith("$2y$")
  );
}

export async function passwordMatches(
  input: string,
  stored: string,
): Promise<boolean> {
  if (isBcryptHash(stored)) {
    return bcrypt.compare(input, stored);
  }
  return safeEqual(input, stored);
}
