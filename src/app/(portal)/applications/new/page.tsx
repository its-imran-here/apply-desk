import { ApplicationForm } from "~/components/application-form";
import { api } from "~/trpc/server";

export const metadata = { title: "New application" };

export default async function NewApplicationPage() {
  const knownStatuses = await api.application.statuses();

  return (
    <div className="grid gap-6">
      <header>
        <h1 className="font-heading text-4xl">New application</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          Add a role that is not in the CSV yet. Status stays as you type it,
          and the desk files it into a group for the dashboard.
        </p>
      </header>
      <ApplicationForm knownStatuses={knownStatuses} cancelHref="/applications" />
    </div>
  );
}
