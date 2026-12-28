import type { Prisma, PrismaClient } from "../../../generated/prisma";

import type { ListQuery, SortKey } from "~/lib/list-query";
import { ATTENTION_GROUPS } from "~/lib/status";
import { computeAnalytics } from "~/lib/analytics";

type Db = PrismaClient | Prisma.TransactionClient;

export const listSelect = {
  id: true,
  externalId: true,
  company: true,
  role: true,
  locationType: true,
  status: true,
  statusGroup: true,
  appliedAt: true,
  updatedAt: true,
} satisfies Prisma.ApplicationSelect;

export type ApplicationListItem = Prisma.ApplicationGetPayload<{
  select: typeof listSelect;
}>;

export const PAGE_SIZE = 20;

export function buildWhere(
  userId: string,
  query: ListQuery,
): Prisma.ApplicationWhereInput {
  const where: Prisma.ApplicationWhereInput = { userId };

  if (query.q) {
    where.OR = [
      { company: { contains: query.q, mode: "insensitive" } },
      { role: { contains: query.q, mode: "insensitive" } },
      { locationType: { contains: query.q, mode: "insensitive" } },
      { status: { contains: query.q, mode: "insensitive" } },
      { statusGroup: { contains: query.q, mode: "insensitive" } },
      { keyRequirements: { contains: query.q, mode: "insensitive" } },
      { answersNotes: { contains: query.q, mode: "insensitive" } },
    ];
  }

  if (query.group) {
    where.statusGroup = query.group;
  }

  if (query.from || query.to) {
    where.appliedAt = {
      ...(query.from ? { gte: new Date(`${query.from}T00:00:00.000Z`) } : {}),
      ...(query.to ? { lte: new Date(`${query.to}T23:59:59.999Z`) } : {}),
    };
  }

  return where;
}

function primaryOrder(
  sort: SortKey,
  dir: "asc" | "desc",
): Prisma.ApplicationOrderByWithRelationInput {
  if (sort === "appliedAt" || sort === "externalId") {
    return {
      [sort]: { sort: dir, nulls: dir === "asc" ? "first" : "last" },
    };
  }
  if (sort === "company") return { company: dir };
  if (sort === "role") return { role: dir };
  if (sort === "status") return { status: dir };
  return { updatedAt: dir };
}

export function buildOrder(
  query: ListQuery,
): Prisma.ApplicationOrderByWithRelationInput[] {
  return [
    primaryOrder(query.sort, query.dir),
    { externalId: { sort: "desc", nulls: "last" } },
    { id: "asc" },
  ];
}

export async function listApplications(db: Db, userId: string, query: ListQuery) {
  const where = buildWhere(userId, query);
  const total = await db.application.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(query.page, pageCount);
  const items = await db.application.findMany({
    where,
    orderBy: buildOrder(query),
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: listSelect,
  });

  return { items, total, page, pageSize: PAGE_SIZE, pageCount };
}

export async function dashboardStats(db: Db, userId: string) {
  const [total, grouped, recent, attention, span] = await Promise.all([
    db.application.count({ where: { userId } }),
    db.application.groupBy({
      by: ["statusGroup"],
      where: { userId },
      _count: { _all: true },
    }),
    db.application.findMany({
      where: { userId },
      orderBy: [
        { appliedAt: { sort: "desc", nulls: "last" } },
        { externalId: "desc" },
      ],
      take: 8,
      select: listSelect,
    }),
    db.application.findMany({
      where: { userId, statusGroup: { in: [...ATTENTION_GROUPS] } },
      orderBy: [{ updatedAt: "desc" }],
      take: 6,
      select: listSelect,
    }),
    db.application.aggregate({
      where: { userId },
      _min: { appliedAt: true },
      _max: { appliedAt: true },
    }),
  ]);

  return {
    total,
    groups: grouped.map((row) => ({
      statusGroup: row.statusGroup,
      count: row._count._all,
    })),
    recent,
    attention,
    earliest: span._min.appliedAt,
    latest: span._max.appliedAt,
  };
}

export async function analyticsStats(db: Db, userId: string) {
  const rows = await db.application.findMany({
    where: { userId },
    select: { id: true, company: true, role: true, locationType: true, status: true,
      statusGroup: true, appliedAt: true, updatedAt: true, keyRequirements: true,
      jobLink: true, applyLink: true },
  });
  return computeAnalytics(rows);
}
