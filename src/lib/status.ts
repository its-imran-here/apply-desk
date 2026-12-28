export const STATUS_GROUPS = [
  "Submitted",
  "In review",
  "Interview",
  "Offer",
  "Rejected",
  "Withdrawn",
  "Blocked",
  "Pending",
  "In progress",
  "Draft",
  "Skipped",
  "Failed",
  "Not submitted",
  "Other",
] as const;

export type StatusGroup = (typeof STATUS_GROUPS)[number];

export const ATTENTION_GROUPS: readonly StatusGroup[] = [
  "Blocked",
  "Pending",
  "In progress",
  "Draft",
  "Not submitted",
  "Failed",
  "In review",
];

export const GROUP_DOT: Record<StatusGroup, string> = {
  Submitted: "bg-amber-300",
  "In review": "bg-sky-300",
  Interview: "bg-violet-300",
  Offer: "bg-emerald-300",
  Rejected: "bg-rose-400",
  Withdrawn: "bg-stone-400",
  Blocked: "bg-orange-400",
  Pending: "bg-yellow-300",
  "In progress": "bg-cyan-300",
  Draft: "bg-slate-300",
  Skipped: "bg-stone-500",
  Failed: "bg-red-400",
  "Not submitted": "bg-amber-600",
  Other: "bg-zinc-400",
};

export function isStatusGroup(value: string): value is StatusGroup {
  return (STATUS_GROUPS as readonly string[]).includes(value);
}

/**
 * Collapse free-text statuses into a stable bucket.
 * Order matters: "Not submitted" contains "submitted", and some withdrawn
 * rows mention an interview that never happened.
 */
export function normalizeStatus(raw: string): StatusGroup {
  const value = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (!value) return "Other";
  if (value.startsWith("not submitted")) return "Not submitted";
  if (value.startsWith("withdrawn")) return "Withdrawn";
  if (value.startsWith("rejected")) return "Rejected";
  if (value.startsWith("in review") || value.includes("in review")) {
    return "In review";
  }
  if (value.startsWith("in progress")) return "In progress";
  if (value.startsWith("submitted")) return "Submitted";
  if (value.startsWith("interview") || /\binterview\b/.test(value)) {
    return "Interview";
  }
  if (value.startsWith("offer")) return "Offer";
  if (value.startsWith("blocked")) return "Blocked";
  if (value.startsWith("pending")) return "Pending";
  if (value.startsWith("draft")) return "Draft";
  if (value.startsWith("skipped")) return "Skipped";
  if (value.startsWith("failed")) return "Failed";
  return "Other";
}
