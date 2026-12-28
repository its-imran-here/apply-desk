import { cn } from "~/lib/utils";
import { GROUP_DOT, isStatusGroup } from "~/lib/status";

export function StatusBadge({
  status,
  group,
}: {
  status: string;
  group: string;
}) {
  const dot = isStatusGroup(group) ? GROUP_DOT[group] : "bg-zinc-400";
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-background/70 px-2 py-0.5 text-xs leading-5">
      <span className={cn("size-1.5 shrink-0 rounded-full", dot)} aria-hidden />
      <span className="truncate">{status}</span>
    </span>
  );
}
