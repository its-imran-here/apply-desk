import Link from "next/link";
import { notFound } from "next/navigation";
import { TRPCError } from "@trpc/server";

import { ApplicationForm } from "~/components/application-form";
import { toIsoDate } from "~/lib/dates";
import { api } from "~/trpc/server";

export const metadata = { title: "Edit application" };

export default async function EditApplicationPage({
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
      <header>
        <Link
          href={`/applications/${application.id}`}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← {application.company}
        </Link>
        <h1 className="mt-3 font-heading text-4xl">Edit application</h1>
      </header>
      <ApplicationForm
        knownStatuses={knownStatuses}
        cancelHref={`/applications/${application.id}`}
        initial={{
          id: application.id,
          externalId: application.externalId ? String(application.externalId) : "",
          company: application.company,
          role: application.role,
          locationType: application.locationType,
          status: application.status,
          appliedAt: toIsoDate(application.appliedAt),
          jobLink: application.jobLink ?? "",
          applyLink: application.applyLink ?? "",
          keyRequirements: application.keyRequirements ?? "",
          answersNotes: application.answersNotes ?? "",
          coverLetter: application.coverLetter ?? "",
        }}
      />
    </div>
  );
}
