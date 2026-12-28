"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Field, nativeSelectClass } from "~/components/field";
import { StatusBadge } from "~/components/status-badge";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import {
  applicationFormSchema,
  type ApplicationFormValues,
} from "~/lib/application-schema";
import { STATUS_GROUPS, normalizeStatus } from "~/lib/status";
import { api } from "~/trpc/react";

export type ApplicationFormInitial = {
  id?: string;
  externalId: string;
  company: string;
  role: string;
  locationType: string;
  status: string;
  appliedAt: string;
  jobLink: string;
  applyLink: string;
  keyRequirements: string;
  answersNotes: string;
  coverLetter: string;
};

const emptyForm: ApplicationFormInitial = {
  externalId: "",
  company: "",
  role: "",
  locationType: "Remote",
  status: "Submitted",
  appliedAt: "",
  jobLink: "",
  applyLink: "",
  keyRequirements: "",
  answersNotes: "",
  coverLetter: "",
};

export function ApplicationForm({
  initial,
  knownStatuses,
  cancelHref,
}: {
  initial?: ApplicationFormInitial;
  knownStatuses: string[];
  cancelHref: string;
}) {
  const router = useRouter();
  const starting = initial ?? emptyForm;
  const [values, setValues] = useState<ApplicationFormValues>({
    ...starting,
    historyNote: "",
  });
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ApplicationFormValues, string>>
  >({});
  const [formError, setFormError] = useState<string | null>(null);

  const create = api.application.create.useMutation();
  const update = api.application.update.useMutation();
  const pending = create.isPending || update.isPending;
  const group = normalizeStatus(values.status || "Other");

  function set<K extends keyof ApplicationFormValues>(
    key: K,
    value: ApplicationFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  const suggestions = [...new Set([...STATUS_GROUPS, ...knownStatuses])];

  return (
    <form
      className="grid gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        setFormError(null);
        const parsed = applicationFormSchema.safeParse(values);
        if (!parsed.success) {
          const next: Partial<Record<keyof ApplicationFormValues, string>> = {};
          for (const issue of parsed.error.issues) {
            const key = issue.path[0];
            if (typeof key === "string" && !(key in next)) {
              next[key as keyof ApplicationFormValues] = issue.message;
            }
          }
          setFieldErrors(next);
          return;
        }
        setFieldErrors({});

        const onError = (error: { message: string }) => {
          setFormError(error.message);
        };

        if (starting.id) {
          update.mutate(
            { ...parsed.data, id: starting.id },
            {
              onError,
              onSuccess: (application) => {
                router.push(`/applications/${application.id}`);
                router.refresh();
              },
            },
          );
          return;
        }

        create.mutate(parsed.data, {
          onError,
          onSuccess: (application) => {
            router.push(`/applications/${application.id}`);
            router.refresh();
          },
        });
      }}
    >
      <section className="grid gap-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-xl">Role</h2>
          <StatusBadge status={values.status || "Status"} group={group} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Company" error={fieldErrors.company}>
            <Input
              value={values.company}
              onChange={(event) => set("company", event.target.value)}
              required
            />
          </Field>
          <Field label="Role" error={fieldErrors.role}>
            <Input
              value={values.role}
              onChange={(event) => set("role", event.target.value)}
              required
            />
          </Field>
          <Field
            label="Location / type"
            hint="Remote, hybrid, timezone, or city notes."
            error={fieldErrors.locationType}
          >
            <Input
              value={values.locationType}
              onChange={(event) => set("locationType", event.target.value)}
            />
          </Field>
          <Field
            label="Applied on"
            hint="Leave blank if there is no send date."
            error={fieldErrors.appliedAt}
          >
            <Input
              type="date"
              value={values.appliedAt}
              onChange={(event) => set("appliedAt", event.target.value)}
            />
          </Field>
          <Field
            label="Status"
            hint={`Grouped as ${group}. Type the exact status, or pick a common one.`}
            error={fieldErrors.status}
          >
            <Input
              list="status-suggestions"
              value={values.status}
              onChange={(event) => set("status", event.target.value)}
              required
            />
            <datalist id="status-suggestions">
              {suggestions.map((status) => (
                <option key={status} value={status} />
              ))}
            </datalist>
          </Field>
          <Field
            label="Log row #"
            hint="Matches the # column in the CSV. Leave blank for a hand-added role."
            error={fieldErrors.externalId}
          >
            <Input
              inputMode="numeric"
              value={values.externalId}
              onChange={(event) => set("externalId", event.target.value)}
            />
          </Field>
        </div>
        <div className="flex flex-wrap gap-2">
          {STATUS_GROUPS.map((status) => (
            <button
              key={status}
              type="button"
              className={nativeSelectClass(
                "h-7 w-auto px-2 text-xs hover:bg-muted",
              )}
              onClick={() => set("status", status)}
            >
              {status}
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
        <h2 className="font-heading text-xl">Links and notes</h2>
        <Field label="Job link" error={fieldErrors.jobLink}>
          <Input
            value={values.jobLink}
            onChange={(event) => set("jobLink", event.target.value)}
            placeholder="https://"
          />
        </Field>
        <Field label="Apply link" error={fieldErrors.applyLink}>
          <Input
            value={values.applyLink}
            onChange={(event) => set("applyLink", event.target.value)}
            placeholder="https://… (Greenhouse)"
          />
        </Field>
        <Field label="Key requirements" error={fieldErrors.keyRequirements}>
          <Textarea
            className="min-h-24"
            value={values.keyRequirements}
            onChange={(event) => set("keyRequirements", event.target.value)}
          />
        </Field>
        <Field label="Answers / notes" error={fieldErrors.answersNotes}>
          <Textarea
            className="min-h-32"
            value={values.answersNotes}
            onChange={(event) => set("answersNotes", event.target.value)}
          />
        </Field>
        <Field label="Cover letter" error={fieldErrors.coverLetter}>
          <Textarea
            className="min-h-40"
            value={values.coverLetter}
            onChange={(event) => set("coverLetter", event.target.value)}
          />
        </Field>
        <Field
          label="History note"
          hint="Optional. Saved on the status timeline with this update."
          error={fieldErrors.historyNote}
        >
          <Input
            value={values.historyNote}
            onChange={(event) => set("historyNote", event.target.value)}
          />
        </Field>
      </section>

      {formError ? (
        <p className="text-sm text-destructive" role="alert">
          {formError}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : starting.id ? "Save changes" : "Add application"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(cancelHref)}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
