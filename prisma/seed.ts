import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { PrismaClient } from "../generated/prisma";
import { parseApplicationsCsv } from "../src/lib/applications-csv";
import { importApplications } from "../src/server/applications/import";
import { hashPassword, isBcryptHash } from "../src/server/auth/password";

const db = new PrismaClient();

/**
 * Bootstrap seed (optional).
 *
 * - If AUTH_EMAIL + AUTH_PASSWORD are set, create that account if it does
 *   not exist yet (AUTH_PASSWORD may be plain or a bcrypt hash). An
 *   existing account is left untouched, so re-seeding never resets a
 *   password the user changed.
 * - Any pre-multi-user applications (userId IS NULL) are claimed by that
 *   account.
 * - If data/applications_log.csv exists locally, import it into that
 *   account only. The CSV is personal data: it is gitignored and is not
 *   part of the public repo. Everyone else registers in the app and
 *   starts with an empty desk.
 */
async function main() {
  const email = process.env.AUTH_EMAIL?.trim().toLowerCase();
  const password = process.env.AUTH_PASSWORD;
  const name = process.env.AUTH_NAME?.trim() || "MD Imran";

  if (!email || !password) {
    console.log(
      "Seed skipped: set AUTH_EMAIL and AUTH_PASSWORD to create the bootstrap account.",
    );
    return;
  }

  const passwordHash = isBcryptHash(password)
    ? password
    : await hashPassword(password);
  const user = await db.user.upsert({
    where: { email },
    update: {},
    create: { email, name, passwordHash },
  });
  console.log(`Bootstrap account ready: ${user.email}`);

  const claimed = await db.$executeRaw`
    UPDATE "Application" SET "userId" = ${user.id} WHERE "userId" IS NULL
  `;
  if (claimed > 0) {
    console.log(`Claimed ${claimed} pre-multi-user applications.`);
  }

  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const filePath = path.join(root, "data", "applications_log.csv");
  if (!existsSync(filePath)) {
    console.log(
      "No data/applications_log.csv found; skipping CSV import (that is fine).",
    );
    return;
  }

  const csv = readFileSync(filePath, "utf8");
  const parsed = parseApplicationsCsv(csv);
  if (parsed.headerError) {
    throw new Error(parsed.headerError);
  }

  const result = await importApplications(db, user.id, parsed.rows, "seed");
  console.log(
    `Seeded applications log for ${user.email}: ${result.created} created, ${result.updated} updated, ${parsed.errors.length} skipped.`,
  );
  if (parsed.errors.length > 0) {
    for (const error of parsed.errors.slice(0, 10)) {
      console.warn(`Row ${error.rowNumber}: ${error.message}`);
    }
  }
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void db.$disconnect();
  });
