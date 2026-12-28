import { z } from "zod";

import { parseAppliedAt } from "~/lib/dates";
import { normalizeStatus } from "~/lib/status";

export const applicationFormSchema = z.object({
  externalId: z
    .string()
    .trim()
    .max(12)
    .refine((value) => value === "" || /^[1-9]\d*$/.test(value), {
      message: "Row number must be a positive integer.",
    }),
  company: z.string().trim().min(1, "Company is required.").max(200),
  role: z.string().trim().min(1, "Role is required.").max(200),
  locationType: z.string().trim().max(200),
  status: z.string().trim().min(1, "Status is required.").max(300),
  appliedAt: z
    .string()
    .trim()
    .refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), {
      message: "Use a YYYY-MM-DD date.",
    }),
  jobLink: z.string().trim().max(2000),
  applyLink: z.string().trim().max(2000),
  keyRequirements: z.string().trim().max(20000),
  answersNotes: z.string().trim().max(50000),
  coverLetter: z.string().trim().max(50000),
  historyNote: z.string().trim().max(2000),
});

export type ApplicationFormValues = z.infer<typeof applicationFormSchema>;

export const applicationUpdateSchema = applicationFormSchema.extend({
  id: z.string().min(1).max(64),
});

export const statusUpdateSchema = z.object({
  id: z.string().min(1).max(64),
  status: z.string().trim().min(1, "Status is required.").max(300),
  historyNote: z.string().trim().max(2000),
});

function emptyToNull(value: string): string | null {
  return value.trim() ? value.trim() : null;
}

export function formToWriteData(values: ApplicationFormValues) {
  const status = values.status.trim();
  return {
    externalId: values.externalId ? Number(values.externalId) : null,
    company: values.company.trim(),
    role: values.role.trim(),
    locationType: values.locationType.trim(),
    status,
    statusGroup: normalizeStatus(status),
    appliedAt: parseAppliedAt(values.appliedAt.trim()),
    jobLink: emptyToNull(values.jobLink),
    applyLink: emptyToNull(values.applyLink),
    keyRequirements: emptyToNull(values.keyRequirements),
    answersNotes: emptyToNull(values.answersNotes),
    coverLetter: emptyToNull(values.coverLetter),
    historyNote: emptyToNull(values.historyNote),
  };
}

export type ApplicationWriteData = ReturnType<typeof formToWriteData>;
