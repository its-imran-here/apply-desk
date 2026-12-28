import Link from "next/link";
import { Card, Pill } from "~/components/charts";
import { buttonVariants } from "~/components/ui/button";
import { auth } from "~/server/auth";
import { api } from "~/trpc/server";
export const metadata = { title: "Settings" };
export default async function SettingsPage() {
  const [session, s] = await Promise.all([auth(), api.application.analytics()]);
  return <div>
    <h1 className="text-[26px] font-bold tracking-tight">Settings</h1>
    <p className="mb-5 mt-1.5 text-[13px] text-muted-foreground">Your account and your data — private to you.</p>
    <div className="grid items-start gap-3.5 xl:grid-cols-2">
      <Card title="Account" hint="Signed in">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-[#d8ff3e] font-extrabold text-[#0a0a0c]">
            {(session?.user?.name ?? session?.user?.email ?? "?").charAt(0).toUpperCase()}</span>
          <span><b className="block">{session?.user?.name ?? "You"}</b>
          <span className="text-sm text-muted-foreground">{session?.user?.email}</span></span>
          <span className="ml-auto"><Pill>{s.total} tracked</Pill></span>
        </div>
      </Card>
      <Card title="Your data" hint="Import, export, back up">
        <div className="flex flex-wrap gap-2">
          <Link href="/import" className={buttonVariants({ variant: "outline" })}>⤓ Import CSV</Link>
          <a href="/api/export" className={buttonVariants()}>Export CSV</a>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Export downloads every application in your account. Import upserts by row number when present,
          so re-importing the same file updates instead of duplicating.</p>
      </Card>
    </div>
  </div>;
}
