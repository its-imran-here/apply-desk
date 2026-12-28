"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { StatusBadge } from "~/components/status-badge";
import { Button } from "~/components/ui/button";
import {
  parseApplicationsCsv,
  type ParseResult,
} from "~/lib/applications-csv";
import { formatDate } from "~/lib/dates";
import { api } from "~/trpc/react";

export function ImportPanel() {
  const router = useRouter();
  const [fileName, setFileName] = useState<string | null>(null);
  const [csv, setCsv] = useState<string | null>(null);
  const [preview, setPreview] = useState<ParseResult | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const importCsv = api.application.importCsv.useMutation();

  function loadFile(file: File) {
    setError(null);
    setMessage(null);
    if (file.size > 2_000_000) {
      setError("That file is larger than 2 MB.");
      return;
    }
    void file.text().then((text) => {
      const parsed = parseApplicationsCsv(text);
      setFileName(file.name);
      setCsv(text);
      setPreview(parsed);
    });
  }

  const previewRows = preview?.rows.slice(0, 5) ?? [];

  return (
    <div className="grid gap-6">
      <section className="grid gap-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
        <div>
          <h2 className="font-heading text-xl">Upload a CSV</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Use these headers: #, Company, Role, Location/Type,
            Status, Date, Job link, Apply link, Key requirements, Answers/notes,
            Cover letter.
          </p>
        </div>
        <label
          className={`grid cursor-pointer gap-1 rounded-xl border border-dashed px-4 py-8 text-center ${
            dragOver ? "border-primary bg-primary/5" : "border-border"
          }`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragOver(false);
            const file = event.dataTransfer.files[0];
            if (file) loadFile(file);
          }}
        >
          <span className="text-sm font-medium">
            {fileName ?? "Drop a CSV here, or choose a file"}
          </span>
          <span className="text-xs text-muted-foreground">
            Up to 2 MB. The file stays in this browser until you confirm.
          </span>
          <input
            className="sr-only"
            type="file"
            accept=".csv,text/csv"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) loadFile(file);
            }}
          />
        </label>

        {preview?.headerError ? (
          <p className="text-sm text-destructive" role="alert">
            {preview.headerError}
          </p>
        ) : null}

        {preview && !preview.headerError ? (
          <div className="grid gap-3">
            <p className="text-sm">
              {preview.rows.length} rows ready
              {preview.errors.length > 0
                ? `, ${preview.errors.length} skipped`
                : ""}
              . Rows that include a # will update that application.
            </p>
            {preview.errors.length > 0 ? (
              <ul className="grid gap-1 text-sm text-destructive">
                {preview.errors.slice(0, 8).map((rowError) => (
                  <li key={`${rowError.rowNumber}-${rowError.message}`}>
                    Row {rowError.rowNumber}: {rowError.message}
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-medium">#</th>
                    <th className="px-3 py-2 font-medium">Company</th>
                    <th className="px-3 py-2 font-medium">Role</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-3 py-2 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {previewRows.map((row) => (
                    <tr key={`${row.rowNumber}-${row.company}`} className="border-t border-border">
                      <td className="px-3 py-2">{row.externalId ?? "—"}</td>
                      <td className="px-3 py-2">{row.company}</td>
                      <td className="px-3 py-2">{row.role}</td>
                      <td className="px-3 py-2">
                        <StatusBadge status={row.status} group={row.statusGroup} />
                      </td>
                      <td className="px-3 py-2">{formatDate(row.appliedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <Button
                type="button"
                disabled={!csv || preview.rows.length === 0 || importCsv.isPending}
                onClick={() => {
                  if (!csv) return;
                  setError(null);
                  importCsv.mutate(
                    { csv },
                    {
                      onSuccess: (result) => {
                        setMessage(
                          `CSV imported. ${result.created} created, ${result.updated} updated${
                            result.errors.length
                              ? `, ${result.errors.length} row issues reported`
                              : ""
                          }.`,
                        );
                        router.refresh();
                      },
                      onError: (mutationError) => setError(mutationError.message),
                    },
                  );
                }}
              >
                {importCsv.isPending ? "Importing…" : "Import these rows"}
              </Button>
            </div>
          </div>
        ) : null}
      </section>

      {message ? (
        <p className="rounded-lg bg-primary/10 px-3 py-2 text-sm" role="status">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
