import type { Prisma, PrismaClient } from "../../../generated/prisma";

import type { ApplicationDraft } from "~/lib/applications-csv";

export type ImportSource = "seed" | "csv";

function noteFor(source: ImportSource, kind: "create" | "status"): string {
  if (kind === "status") return "Status updated from CSV import.";
  if (source === "seed") return "Seeded from the applications log.";
  return "Imported from CSV.";
}

function draftData(userId: string, draft: ApplicationDraft) {
  return {
    userId,
    externalId: draft.externalId,
    company: draft.company,
    role: draft.role,
    locationType: draft.locationType,
    status: draft.status,
    statusGroup: draft.statusGroup,
    appliedAt: draft.appliedAt,
    jobLink: draft.jobLink,
    applyLink: draft.applyLink,
    keyRequirements: draft.keyRequirements,
    answersNotes: draft.answersNotes,
    coverLetter: draft.coverLetter,
  };
}

export async function importApplications(
  db: PrismaClient,
  userId: string,
  drafts: ApplicationDraft[],
  source: ImportSource,
) {
  return db.$transaction(
    async (tx) => {
      const externalIds = drafts.flatMap((draft) =>
        draft.externalId == null ? [] : [draft.externalId],
      );
      const existing = await tx.application.findMany({
        where: { userId, externalId: { in: externalIds } },
        select: { id: true, externalId: true, status: true },
      });
      const byExternal = new Map<
        number,
        { id: string; externalId: number | null; status: string }
      >();
      for (const row of existing) {
        if (row.externalId != null) byExternal.set(row.externalId, row);
      }

      let created = 0;
      let updated = 0;

      for (const draft of drafts) {
        const current =
          draft.externalId == null
            ? undefined
            : byExternal.get(draft.externalId);
        if (current) {
          await tx.application.update({
            where: { id: current.id, userId },
            data: draftData(userId, draft),
          });
          if (current.status !== draft.status) {
            await tx.statusHistory.create({
              data: {
                applicationId: current.id,
                status: draft.status,
                note: noteFor(source, "status"),
              },
            });
          }
          current.status = draft.status;
          updated += 1;
          continue;
        }

        const application = await tx.application.create({
          data: draftData(userId, draft),
        });
        await tx.statusHistory.create({
          data: {
            applicationId: application.id,
            status: draft.status,
            note: noteFor(source, "create"),
          },
        });
        if (draft.externalId != null) {
          byExternal.set(draft.externalId, {
            id: application.id,
            externalId: draft.externalId,
            status: draft.status,
          });
        }
        created += 1;
      }

      return { created, updated };
    },
    { timeout: 120_000 },
  );
}

export function isUniqueConstraint(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as Prisma.PrismaClientKnownRequestError).code === "P2002"
  );
}
