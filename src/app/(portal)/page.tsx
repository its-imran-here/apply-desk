import Link from "next/link";

import { StatusBadge } from "~/components/status-badge";
import { buttonVariants } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { formatDate } from "~/lib/dates";
import { isStatusGroup, STATUS_GROUPS } from "~/lib/status";
import { cn } from "~/lib/utils";
import { api } from "~/trpc/server";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const stats = await api.application.dashboard();
  const counts = new Map(
    stats.groups.map((group) => [group.statusGroup, group.count]),
  );
  const tiles = [
    ...STATUS_GROUPS.filter((group) => (counts.get(group) ?? 0) > 0).map(
      (group) => ({
        group,
        count: counts.get(group) ?? 0,
      }),
    ),
    ...stats.groups
      .filter((group) => !isStatusGroup(group.statusGroup))
      .map((group) => ({
        group: group.statusGroup,
        count: group.count,
      })),
  ];

  const span =
    stats.earliest && stats.latest
      ? `${formatDate(stats.earliest)} – ${formatDate(stats.latest)}`
      : null;

  return (
    <div className="grid gap-8">
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs tracking-[0.18em] text-muted-foreground uppercase">
            Your applications
          </p>
          <h1 className="mt-2 font-heading text-4xl sm:text-5xl">Apply Desk</h1>
          <p className="mt-3 max-w-xl text-muted-foreground">
            {stats.total === 0
              ? "No applications yet. Add your first one or import a CSV."
              : `${stats.total} applications${span ? ` · ${span}` : ""}.`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/applications/new" className={buttonVariants()}>
            New application
          </Link>
          <Link
            href="/import"
            className={buttonVariants({ variant: "outline" })}
          >
            Import CSV
          </Link>
        </div>
      </header>

      <form action="/applications" className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="dash-search">
          Search applications
        </label>
        <Input
          id="dash-search"
          name="q"
          placeholder="Search company, role, or notes"
        />
        <button type="submit" className={buttonVariants({ variant: "secondary" })}>
          Search
        </button>
      </form>

      {stats.total === 0 ? (
        <section className="rounded-xl bg-card p-6 ring-1 ring-foreground/10">
          <h2 className="font-heading text-2xl">The log is empty</h2>
          <p className="mt-2 max-w-lg text-sm text-muted-foreground">
            Add your first application, or import a CSV you already keep.
            Then track every status change here.
          </p>
          <Link href="/import" className={cn(buttonVariants(), "mt-4")}>
            Import a CSV
          </Link>
        </section>
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {tiles.map((tile) => (
              <Link
                key={tile.group}
                href={`/applications?group=${encodeURIComponent(tile.group)}`}
                className="rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition-colors hover:ring-primary/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm text-muted-foreground">{tile.group}</p>
                  <p className="font-heading text-3xl leading-none">{tile.count}</p>
                </div>
              </Link>
            ))}
          </section>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
            <section className="rounded-xl bg-card ring-1 ring-foreground/10">
              <div className="flex items-center justify-between px-4 py-3">
                <h2 className="font-heading text-xl">Recent</h2>
                <Link
                  href="/applications"
                  className="text-sm text-primary underline-offset-4 hover:underline"
                >
                  All applications
                </Link>
              </div>
              <ul className="divide-y divide-border">
                {stats.recent.map((application) => (
                  <li key={application.id}>
                    <Link
                      href={`/applications/${application.id}`}
                      className="grid gap-2 px-4 py-3 hover:bg-muted/40 sm:grid-cols-[1fr_auto] sm:items-center"
                    >
                      <span>
                        <span className="block font-medium">
                          {application.company}
                        </span>
                        <span className="block text-sm text-muted-foreground">
                          {application.role}
                        </span>
                      </span>
                      <span className="flex items-center justify-between gap-3 sm:justify-end">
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
            </section>

            <section className="rounded-xl bg-card ring-1 ring-foreground/10">
              <div className="px-4 py-3">
                <h2 className="font-heading text-xl">Still open</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Drafts, blocks, failures, and anything waiting on a reply.
                </p>
              </div>
              {stats.attention.length === 0 ? (
                <p className="px-4 pb-4 text-sm text-muted-foreground">
                  Nothing in those statuses right now.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {stats.attention.map((application) => (
                    <li key={application.id}>
                      <Link
                        href={`/applications/${application.id}`}
                        className="block px-4 py-3 hover:bg-muted/40"
                      >
                        <span className="block font-medium">
                          {application.company}
                        </span>
                        <span className="mt-1 block text-sm text-muted-foreground">
                          {application.role}
                        </span>
                        <span className="mt-2 block">
                          <StatusBadge
                            status={application.status}
                            group={application.statusGroup}
                          />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
