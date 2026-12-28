import Link from "next/link";
import { Card, Pill } from "~/components/charts";
import { ageDays, type AnalyticsRow } from "~/lib/analytics";
import { api } from "~/trpc/server";
export const metadata = { title: "Reminders" };
function Rows({ items, tone, label }: { items: AnalyticsRow[]; tone: "amber" | "grey" | "blue"; label: (a: AnalyticsRow) => string }) {
  if (!items.length) return <p className="text-sm text-muted-foreground">Nothing here. 🎉</p>;
  return <>{items.slice(0, 15).map(a => <div key={a.id} className="flex items-center gap-3 border-b border-[#1a1a20] py-3 last:border-0">
    <span className="min-w-0 text-[13px]"><Link href={`/applications/${a.id}`} className="block truncate font-semibold hover:text-[#d8ff3e]">{a.company}</Link>
    <span className="block truncate text-xs text-muted-foreground">{a.role} · {a.locationType || "—"}</span></span>
    <span className="ml-auto"><Pill tone={tone}>{label(a)}</Pill></span></div>)}
    {items.length > 15 ? <p className="pt-3 text-xs text-muted-foreground">+{items.length - 15} more in Applications</p> : null}</>;
}
export default async function RemindersPage() {
  const s = await api.application.analytics();
  return <div>
    <h1 className="text-[26px] font-bold tracking-tight">◷ Reminders</h1>
    <p className="mb-5 mt-1.5 text-[13px] text-muted-foreground">{s.followUpsDue.length} follow-ups due · {s.stale.length} stale · {s.upcoming.length} going stale this week</p>
    <div className="grid items-start gap-3.5 xl:grid-cols-2">
      <div className="grid gap-3.5">
        <Card title="Follow-ups due" hint="Submitted 7–30 days ago, no reply — polite nudge">
          <Rows items={s.followUpsDue} tone="amber" label={a => `${ageDays(a.appliedAt)}d ago`} /></Card>
        <Card title="Going stale this week" hint="Recent submissions hit day 7 soon">
          <Rows items={s.upcoming} tone="blue" label={a => `day ${ageDays(a.appliedAt)}`} /></Card>
      </div>
      <div className="grid gap-3.5">
        <Card title="Stale over 30 days" hint="Archive, or one final nudge then let go">
          <Rows items={s.stale} tone="grey" label={a => `${ageDays(a.appliedAt)}d`} /></Card>
        <Card title="Interview prep" hint="Ready before the first call">
          {[
            ["60-second intro: manager + full-stack + infra", "Draft", "amber"],
            ["Relocation answer: 1-month notice, sponsored permit / Blue Card", "Ready", "lime"],
            ["Proof pack: passport · degree + transcript · employment letters · payslips", "Check", "amber"],
            ["Portfolio walkthrough ready to screen-share", "Ready", "lime"],
            ["Check both inboxes daily — replies move to Screening", "Daily", "blue"],
          ].map(([title, label, tone]) => <div key={title} className="flex items-center justify-between gap-3 border-b border-[#1a1a20] py-3 last:border-0">
            <span className="text-[13px]">{title}</span><Pill tone={tone as "amber" | "lime" | "blue"}>{label}</Pill></div>)}
        </Card>
      </div>
    </div>
  </div>;
}
