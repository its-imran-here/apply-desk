-- Multi-user: accounts in "User", every application owned by a user.
-- userId is added nullable so existing single-user rows survive the deploy;
-- `pnpm db:seed` (with AUTH_EMAIL/AUTH_PASSWORD set) creates the bootstrap
-- account and claims those orphan rows for it. Run the seed right after
-- migrating, before anyone uses the app.

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_createdAt_idx" ON "User"("createdAt");

-- AlterTable
ALTER TABLE "Application" ADD COLUMN "userId" TEXT;

-- DropIndex
DROP INDEX "Application_externalId_key";

-- DropIndex
DROP INDEX "Application_statusGroup_idx";

-- DropIndex
DROP INDEX "Application_appliedAt_idx";

-- DropIndex
DROP INDEX "Application_company_idx";

-- DropIndex
DROP INDEX "Application_updatedAt_idx";

-- CreateIndex
CREATE UNIQUE INDEX "Application_userId_externalId_key" ON "Application"("userId", "externalId");

-- CreateIndex
CREATE INDEX "Application_userId_statusGroup_idx" ON "Application"("userId", "statusGroup");

-- CreateIndex
CREATE INDEX "Application_userId_appliedAt_idx" ON "Application"("userId", "appliedAt");

-- CreateIndex
CREATE INDEX "Application_userId_company_idx" ON "Application"("userId", "company");

-- CreateIndex
CREATE INDEX "Application_userId_updatedAt_idx" ON "Application"("userId", "updatedAt");

-- AddForeignKey
ALTER TABLE "Application" ADD CONSTRAINT "Application_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
