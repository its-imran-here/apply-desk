import Link from "next/link";
import { redirect } from "next/navigation";

import { StatusBadge } from "~/components/status-badge";
import { buttonVariants } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { nativeSelectClass } from "~/components/field";
import { formatDate } from "~/lib/dates";
import {
  firstParam,
  parseListQuery,
  toSearchParams,
  type ListQuery,
  type SortKey,
} from "~/lib/list-query";
import { STATUS_GROUPS } from "~/lib/status";
import { cn } from "~/lib/utils";
import { api } from "~/trpc/server";

export const metadata = { title: "Applications" };

const columns: { key: SortKey; label: string; className?: string }[] = [
  { key: "externalId", label: "#" },
  { key: "company", label: "Company" },
  { key: "role", label: "Role", className: "hidden md:table-cell" },
  { key: "status", label: "Status" },
  { key: "appliedAt", label: "Applied" },
];

function defaultDir(sort: SortKey): "asc" | "desc" {
  return sort === "company" || sort === "role" || sort === "status"
    ? "asc"
    : "desc";
}

function SortHeader({
  column,
  query,
}: {
  column: (typeof columns)[number];
  query: ListQuery;
}) {
  const active = query.sort === column.key;
  const dir = active
    ? query.dir === "asc"
      ? "desc"
      : "asc"
    : defaultDir(column.key);
  return (
    <th className={cn("px-3 py-2 font-medium", column.className)}>
      <Link
        href={`/applications${toSearchParams(query, { sort: column.key, dir, page: 1 })}`}
        className="inline-flex items-center gap-1 hover:text-foreground"
      >
        {column.label}
        {active ? <span aria-hidden>{query.dir === "asc" ? "↑" : "↓"}</span> : null}
      </Link>
    </th>
  );
}

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const query = parseListQuery({
    q: firstParam(raw.q),
    group: firstParam(raw.group),
    from: firstParam(raw.from),
    to: firstParam(raw.to),
    sort: firstParam(raw.sort),
    dir: firstParam(raw.dir),
    page: firstParam(raw.page),
  });
  const result = await api.application.list({
    q: query.q,
    group: query.group,
    from: query.from,
    to: query.to,
    sort: query.sort,
    dir: query.dir,
    page: query.page,
  });

  if (result.page !== query.page) {
    redirect(`/applications${toSearchParams({ ...query, page: result.page })}`);
  }

  const activeQuery = { ...query, page: result.page };
  const filtered = Boolean(query.q || query.group || query.from || query.to);
  const start = result.total === 0 ? 0 : (result.page - 1) * result.pageSize + 1;
  const end = Math.min(result.total, result.page * result.pageSize);

  return (
    <div className="grid gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-4xl">Applications</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {result.total === 0
              ? "No rows in this view."
              : `Showing ${start}–${end} of ${result.total}.`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={`/api/export${toSearchParams(activeQuery, { page: 1 })}`}
            className={buttonVariants({ variant: "outline" })}
          >
            {filtered ? "Export view" : "Export CSV"}
          </a>
          {filtered ? (
            <a href="/api/export" className={buttonVariants({ variant: "ghost" })}>
              Export all
            </a>
          ) : null}
          <Link href="/applications/new" className={buttonVariants()}>
            New application
          </Link>
        </div>
      </header>

      <form
        action="/applications"
        className="grid gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10 md:grid-cols-[minmax(0,1.4fr)_180px_minmax(220px,280px)_auto] md:items-end"
      >
        <label className="sr-only" htmlFor="q">
          Search
        </label>
        <Input
          id="q"
          name="q"
          defaultValue={query.q}
          placeholder="Company, role, status, notes"
        />
        <label className="sr-only" htmlFor="group">
          Status
        </label>
        <select
          id="group"
          name="group"
          defaultValue={query.group}
          className={nativeSelectClass()}
        >
          <option value="">All statuses</option>
          {STATUS_GROUPS.map((group) => (
            <option key={group} value={group}>
              {group}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <label className="grid gap-1 text-xs text-muted-foreground">
            From
            <Input type="date" name="from" defaultValue={query.from} />
          </label>
          <label className="grid gap-1 text-xs text-muted-foreground">
            To
            <Input type="date" name="to" defaultValue={query.to} />
          </label>
        </div>
        {query.sort !== "appliedAt" ? (
          <input type="hidden" name="sort" value={query.sort} />
        ) : null}
        {query.dir !== "desc" ? (
          <input type="hidden" name="dir" value={query.dir} />
        ) : null}
        <div className="flex gap-2">
          <button type="submit" className={buttonVariants()}>
            Filter
          </button>
          {filtered ? (
            <Link
              href="/applications"
              className={buttonVariants({ variant: "ghost" })}
            >
              Reset
            </Link>
          ) : null}
        </div>
      </form>

      {result.items.length === 0 ? (
        <section className="rounded-xl bg-card p-6 ring-1 ring-foreground/10">
          <h2 className="font-heading text-2xl">
            {filtered ? "Nothing matches these filters" : "No applications yet"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {filtered
              ? "Clear the search or pick another status."
              : "Import the CSV log or add an application by hand."}
          </p>
          <div className="mt-4 flex gap-2">
            {filtered ? (
              <Link href="/applications" className={buttonVariants({ variant: "outline" })}>
                Reset filters
              </Link>
            ) : (
              <Link href="/import" className={buttonVariants()}>
                Import CSV
              </Link>
            )}
          </div>
        </section>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10 md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs text-muted-foreground">
                  <tr>
                    {columns.map((column) => (
                      <SortHeader key={column.key} column={column} query={activeQuery} />
                    ))}
                    <th className="hidden px-3 py-2 font-medium lg:table-cell">
                      Location
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {result.items.map((application) => (
                    <tr
                      key={application.id}
                      className="border-b border-border last:border-0 hover:bg-muted/40"
                    >
                      <td className="px-3 py-3 text-muted-foreground">
                        {application.externalId ?? "—"}
                      </td>
                      <td className="px-3 py-3">
                        <Link
                          href={`/applications/${application.id}`}
                          className="font-medium hover:underline"
                        >
                          {application.company}
                        </Link>
                        <span className="mt-0.5 block text-muted-foreground md:hidden">
                          {application.role}
                        </span>
                      </td>
                      <td className="hidden px-3 py-3 md:table-cell">
                        {application.role}
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge
                          status={application.status}
                          group={application.statusGroup}
                        />
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        {formatDate(application.appliedAt)}
                      </td>
                      <td className="hidden px-3 py-3 text-muted-foreground lg:table-cell">
                        {application.locationType || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <ul className="divide-y divide-border overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10 md:hidden">
            {result.items.map((application) => (
              <li key={application.id}>
                <Link
                  href={`/applications/${application.id}`}
                  className="block px-4 py-3"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span>
                      <span className="block font-medium">{application.company}</span>
                      <span className="block text-sm text-muted-foreground">
                        {application.role}
                      </span>
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {application.externalId ? `#${application.externalId}` : ""}
                    </span>
                  </span>
                  <span className="mt-2 flex items-center justify-between gap-3">
                    <StatusBadge
                      status={application.status}
                      group={application.statusGroup}
                    />
                    <span className="text-xs text-muted-foreground">
                      {formatDate(application.appliedAt)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          {result.pageCount > 1 ? (
            <nav className="flex items-center justify-between text-sm" aria-label="Pagination">
              {result.page > 1 ? (
                <Link
                  href={`/applications${toSearchParams(activeQuery, { page: result.page - 1 })}`}
                  className={buttonVariants({ variant: "outline" })}
                >
                  Previous
                </Link>
              ) : (
                <span />
              )}
              <p className="text-muted-foreground">
                Page {result.page} of {result.pageCount}
              </p>
              {result.page < result.pageCount ? (
                <Link
                  href={`/applications${toSearchParams(activeQuery, { page: result.page + 1 })}`}
                  className={buttonVariants({ variant: "outline" })}
                >
                  Next
                </Link>
              ) : (
                <span />
              )}
            </nav>
          ) : null}
        </>
      )}
    </div>
  );
}
