import { ImportPanel } from "~/components/import-panel";

export const metadata = { title: "Import" };

export default function ImportPage() {
  return (
    <div className="grid gap-6">
      <header>
        <h1 className="font-heading text-4xl">Import</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Bring in the applications log or a later export. Matching row numbers
          update what is already here. New numbers are added. Nothing in this
          importer invents applications.
        </p>
      </header>
      <ImportPanel />
    </div>
  );
}
