import { TRPCError } from "@trpc/server";
import { z } from "zod";

import {
  applicationUpdateSchema,
  formToWriteData,
  statusUpdateSchema,
  applicationFormSchema,
} from "~/lib/application-schema";
import { parseApplicationsCsv } from "~/lib/applications-csv";
import { parseListQuery } from "~/lib/list-query";
import { normalizeStatus } from "~/lib/status";
import { analyticsStats, dashboardStats, listApplications } from "~/server/applications/queries";
import {
  importApplications,
  isUniqueConstraint,
} from "~/server/applications/import";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

const listSchema = z.object({
  q: z.string().optional(),
  group: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  sort: z.string().optional(),
  dir: z.string().optional(),
  page: z.number().int().min(1).optional(),
});

export const applicationRouter = createTRPCRouter({
  dashboard: protectedProcedure.query(({ ctx }) =>
    dashboardStats(ctx.db, ctx.userId),
  ),
  analytics: protectedProcedure.query(({ ctx }) =>
    analyticsStats(ctx.db, ctx.userId),
  ),

  list: protectedProcedure.input(listSchema).query(({ ctx, input }) =>
    listApplications(
      ctx.db,
      ctx.userId,
      parseListQuery({
        q: input.q,
        group: input.group,
        from: input.from,
        to: input.to,
        sort: input.sort,
        dir: input.dir,
        page: input.page ? String(input.page) : "1",
      }),
    ),
  ),

  statuses: protectedProcedure.query(async ({ ctx }) => {
    const rows = await ctx.db.application.findMany({
      where: { userId: ctx.userId },
      distinct: ["status"],
      select: { status: true },
      orderBy: { status: "asc" },
    });
    return rows.map((row) => row.status);
  }),

  byId: protectedProcedure
    .input(z.object({ id: z.string().min(1).max(64) }))
    .query(async ({ ctx, input }) => {
      const application = await ctx.db.application.findFirst({
        where: { id: input.id, userId: ctx.userId },
        include: { history: { orderBy: { createdAt: "desc" } } },
      });
      if (!application) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "That application is not in the log.",
        });
      }
      return application;
    }),

  create: protectedProcedure
    .input(applicationFormSchema)
    .mutation(async ({ ctx, input }) => {
      const data = formToWriteData(input);
      try {
        const application = await ctx.db.application.create({
          data: {
            userId: ctx.userId,
            externalId: data.externalId,
            company: data.company,
            role: data.role,
            locationType: data.locationType,
            status: data.status,
            statusGroup: data.statusGroup,
            appliedAt: data.appliedAt,
            jobLink: data.jobLink,
            applyLink: data.applyLink,
            keyRequirements: data.keyRequirements,
            answersNotes: data.answersNotes,
            coverLetter: data.coverLetter,
          },
        });
        await ctx.db.statusHistory.create({
          data: {
            applicationId: application.id,
            status: data.status,
            note: data.historyNote ?? "Application added.",
          },
        });
        return application;
      } catch (error) {
        if (isUniqueConstraint(error)) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "That row number is already used.",
          });
        }
        throw error;
      }
    }),

  update: protectedProcedure
    .input(applicationUpdateSchema)
    .mutation(async ({ ctx, input }) => {
      const data = formToWriteData(input);
      const existing = await ctx.db.application.findFirst({
        where: { id: input.id, userId: ctx.userId },
        select: { id: true, status: true },
      });
      if (!existing) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "That application is not in the log.",
        });
      }

      try {
        const application = await ctx.db.application.update({
          where: { id: input.id, userId: ctx.userId },
          data: {
            externalId: data.externalId,
            company: data.company,
            role: data.role,
            locationType: data.locationType,
            status: data.status,
            statusGroup: data.statusGroup,
            appliedAt: data.appliedAt,
            jobLink: data.jobLink,
            applyLink: data.applyLink,
            keyRequirements: data.keyRequirements,
            answersNotes: data.answersNotes,
            coverLetter: data.coverLetter,
          },
        });

        const statusChanged = existing.status !== data.status;
        if (statusChanged || data.historyNote) {
          await ctx.db.statusHistory.create({
            data: {
              applicationId: application.id,
              status: data.status,
              note: data.historyNote ?? "Status updated.",
            },
          });
        }
        return application;
      } catch (error) {
        if (isUniqueConstraint(error)) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "That row number is already used.",
          });
        }
        throw error;
      }
    }),

  updateStatus: protectedProcedure
    .input(statusUpdateSchema)
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.application.findFirst({
        where: { id: input.id, userId: ctx.userId },
        select: { status: true },
      });
      if (!existing) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "That application is not in the log.",
        });
      }

      const status = input.status.trim();
      const note = input.historyNote.trim();
      const statusChanged = existing.status !== status;
      if (!statusChanged && !note) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Change the status or add a note.",
        });
      }

      const application = await ctx.db.application.update({
        where: { id: input.id, userId: ctx.userId },
        data: {
          status,
          statusGroup: normalizeStatus(status),
        },
      });
      await ctx.db.statusHistory.create({
        data: {
          applicationId: application.id,
          status,
          note: note || "Status updated.",
        },
      });
      return application;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string().min(1).max(64) }))
    .mutation(async ({ ctx, input }) => {
      const { count } = await ctx.db.application.deleteMany({
        where: { id: input.id, userId: ctx.userId },
      });
      if (count === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "That application is already gone.",
        });
      }
      return { ok: true as const };
    }),

  importCsv: protectedProcedure
    .input(z.object({ csv: z.string().min(1).max(2_000_000) }))
    .mutation(async ({ ctx, input }) => {
      const parsed = parseApplicationsCsv(input.csv);
      if (parsed.headerError) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: parsed.headerError,
        });
      }
      if (parsed.rows.length === 0) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "No importable rows were found.",
        });
      }
      const result = await importApplications(ctx.db, ctx.userId, parsed.rows, "csv");
      return { ...result, errors: parsed.errors.slice(0, 20) };
    }),

});
