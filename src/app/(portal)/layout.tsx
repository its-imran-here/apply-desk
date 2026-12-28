import { redirect } from "next/navigation";
import { Shell } from "~/components/shell";
import { auth } from "~/server/auth";
import { api } from "~/trpc/server";
export const dynamic = "force-dynamic";
export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const stats = await api.application.analytics();
  return <Shell email={session.user.email ?? ""} name={session.user.name ?? ""}
    stats={{ total: stats.total, queued: stats.queue.length, remindersDue: stats.remindersDue, thisWeek: stats.thisWeek }}>
    {children}</Shell>;
}
