import Link from "next/link";
import { notFound } from "next/navigation";
import { TRPCError } from "@trpc/server";

import { DeleteApplication } from "~/components/delete-application";
import { ExternalLink } from "~/components/external-link";
import { StatusBadge } from "~/components/status-badge";
import { StatusPanel } from "~/components/status-panel";
import { buttonVariants } from "~/components/ui/button";
import { formatDate, formatDateTime } from "~/lib/dates";
import { api } from "~/trpc/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  try {
    const application = await api.application.byId({ id });
    return { title: `${application.company} · ${application.role}` };
  } catch {
    return { title: "Application" };
  }
}

function Block({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1">
      <dt className="text-xs tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="text-sm leading-6">{children}</dd>
    </div>
  );
}

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let application;
  try {
    application = await api.application.byId({ id });
  } catch (error) {
    if (error instanceof TRPCError && error.code === "NOT_FOUND") notFound();
    throw error;
  }
  const knownStatuses = await api.application.statuses();

  return (
    <div className="grid gap-6">
      <div>
        <Link
          href="/applications"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Applications
        </Link>
        <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">
              {application.externalId ? `#${application.externalId}` : "No row number"}
              {" · "}
              {application.locationType || "Location not set"}
            </p>
            <h1 className="mt-1 font-heading text-4xl">{application.company}</h1>
            <p className="mt-1 text-lg text-muted-foreground">{application.role}</p>
            <div className="mt-3">
              <StatusBadge
                status={application.status}
                group={application.statusGroup}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/applications/${application.id}/edit`}
              className={buttonVariants({ variant: "outline" })}
            >
              Edit
            </Link>
            <DeleteApplication
              id={application.id}
              company={application.company}
              role={application.role}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid gap-6">
          <dl className="grid gap-5 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:grid-cols-2 sm:p-5">
            <Block label="Applied">{formatDate(application.appliedAt)}</Block>
            <Block label="Group">{application.statusGroup}</Block>
            <Block label="Job link">
              <ExternalLink value={application.jobLink} />
            </Block>
            <Block label="Apply link">
              <ExternalLink value={application.applyLink} />
            </Block>
            <div className="sm:col-span-2">
              <Block label="Key requirements">
                {application.keyRequirements ? (
                  <p className="whitespace-pre-wrap">{application.keyRequirements}</p>
                ) : (
                  <span className="text-muted-foreground">None recorded.</span>
                )}
              </Block>
            </div>
            <div className="sm:col-span-2">
              <Block label="Answers / notes">
                {application.answersNotes ? (
                  <p className="whitespace-pre-wrap">{application.answersNotes}</p>
                ) : (
                  <span className="text-muted-foreground">None recorded.</span>
                )}
              </Block>
            </div>
            <div className="sm:col-span-2">
              <Block label="Cover letter">
                {application.coverLetter ? (
                  <p className="whitespace-pre-wrap">{application.coverLetter}</p>
                ) : (
                  <span className="text-muted-foreground">None recorded.</span>
                )}
              </Block>
            </div>
          </dl>

          <section className="rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
            <h2 className="font-heading text-xl">History</h2>
            {application.history.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No status notes yet.
              </p>
            ) : (
              <ol className="mt-4 grid gap-4 border-l border-border pl-4">
                {application.history.map((entry) => (
                  <li key={entry.id} className="relative">
                    <span className="absolute top-1.5 -left-[21px] size-2 rounded-full bg-primary" />
                    <p className="text-sm font-medium">{entry.status}</p>
                    {entry.note ? (
                      <p className="mt-1 text-sm whitespace-pre-wrap text-muted-foreground">
                        {entry.note}
                      </p>
                    ) : null}
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDateTime(entry.createdAt)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <p className="text-xs text-muted-foreground">
            Added {formatDateTime(application.createdAt)} · Updated{" "}
            {formatDateTime(application.updatedAt)}
          </p>
        </div>

        <StatusPanel
          id={application.id}
          status={application.status}
          knownStatuses={knownStatuses}
        />
      </div>
    </div>
  );
}
