"use client";

import { Button } from "~/components/ui/button";

export default function PortalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-xl bg-card p-6 ring-1 ring-foreground/10">
      <h1 className="font-heading text-2xl">The desk could not load this page</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {error.message || "Something interrupted the request."}
      </p>
      <Button type="button" className="mt-4" onClick={() => reset()}>
        Try again
      </Button>
    </div>
  );
}
