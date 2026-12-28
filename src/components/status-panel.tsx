"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { StatusBadge } from "~/components/status-badge";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { STATUS_GROUPS, normalizeStatus } from "~/lib/status";
import { api } from "~/trpc/react";

export function StatusPanel({
  id,
  status,
  knownStatuses,
}: {
  id: string;
  status: string;
  knownStatuses: string[];
}) {
  const router = useRouter();
  const [nextStatus, setNextStatus] = useState(status);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const update = api.application.updateStatus.useMutation();
  const group = normalizeStatus(nextStatus || "Other");
  const suggestions = [...new Set([...STATUS_GROUPS, ...knownStatuses])];

  return (
    <form
      className="grid gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10"
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);
        update.mutate(
          { id, status: nextStatus, historyNote: note },
          {
            onSuccess: () => {
              setNote("");
              toast.success("Status saved");
              router.refresh();
            },
            onError: (mutationError) => setError(mutationError.message),
          },
        );
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-lg">Update status</h2>
        <StatusBadge status={nextStatus || "Status"} group={group} />
      </div>
      <label className="grid gap-1.5 text-sm">
        Status
        <Input
          list={`status-${id}`}
          value={nextStatus}
          onChange={(event) => setNextStatus(event.target.value)}
          required
        />
        <datalist id={`status-${id}`}>
          {suggestions.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
      </label>
      <label className="grid gap-1.5 text-sm">
        Note
        <Input
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="What changed?"
        />
      </label>
      <p className="text-xs text-muted-foreground">Grouped as {group}.</p>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={update.isPending}>
        {update.isPending ? "Saving…" : "Save status"}
      </Button>
    </form>
  );
}
