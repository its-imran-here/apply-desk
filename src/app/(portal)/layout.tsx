import { redirect } from "next/navigation";

import { Shell } from "~/components/shell";
import { auth } from "~/server/auth";

export const dynamic = "force-dynamic";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return <Shell email={session.user.email ?? ""}>{children}</Shell>;
}
