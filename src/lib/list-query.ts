export const SORT_KEYS = [
  "appliedAt",
  "company",
  "role",
  "status",
  "externalId",
  "updatedAt",
] as const;

export type SortKey = (typeof SORT_KEYS)[number];

export type ListQuery = {
  q: string;
  group: string;
  from: string;
  to: string;
  sort: SortKey;
  dir: "asc" | "desc";
  page: number;
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function parseListQuery(source: {
  q?: string | null;
  group?: string | null;
  from?: string | null;
  to?: string | null;
  sort?: string | null;
  dir?: string | null;
  page?: string | null;
}): ListQuery {
  const sort = SORT_KEYS.find((key) => key === source.sort) ?? "appliedAt";
  const dir = source.dir === "asc" || source.dir === "desc" ? source.dir : "desc";
  const pageNumber = Number(source.page ?? "1");
  const page =
    Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1;

  return {
    q: (source.q ?? "").trim().slice(0, 200),
    group: (source.group ?? "").trim().slice(0, 80),
    from: DATE.test(source.from ?? "") ? (source.from ?? "") : "",
    to: DATE.test(source.to ?? "") ? (source.to ?? "") : "",
    sort,
    dir,
    page,
  };
}

export function toSearchParams(
  query: ListQuery,
  patch: Partial<ListQuery> = {},
): string {
  const next = { ...query, ...patch };
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.group) params.set("group", next.group);
  if (next.from) params.set("from", next.from);
  if (next.to) params.set("to", next.to);
  if (next.sort !== "appliedAt") params.set("sort", next.sort);
  if (next.dir !== "desc") params.set("dir", next.dir);
  if (next.page > 1) params.set("page", String(next.page));
  const value = params.toString();
  return value ? `?${value}` : "";
}

export function firstParam(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}
