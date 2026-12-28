import Link from "next/link";
import { Bar, Card, Pill } from "~/components/charts";
import { buttonVariants } from "~/components/ui/button";
import { formatDate } from "~/lib/dates";
import { api } from "~/trpc/server";
export const metadata = { title: "Auto Apply" };
const SUGGESTED = [
  { name: "Preply", detail: "Barcelona · relocation stated" },
  { name: "AgileEngine", detail: "Sofia · mid-size product" },
  { name: "Awin", detail: "Iași / Warsaw" },
  { name: "Infobip", detail: "Zagreb · official careers" },
  { name: "Voypost", detail: "Berlin · apply before 8 Jan 2027" },
];
const RULES = [
  "Realistic companies only — SMEs, agencies, mid-size product. No big-tech elite bar.",
  "EU relocation first, remote second. Sponsorship stated upfront, honestly.",
  "No salary unless the form asks — then EUR/USD only, permit-safe.",
  "Honest degree and work-authorization answers, every time.",
  "Email-only roles pause for your approval before anything is sent.",
];
export default async function AutoApplyPage() {
  const s = await api.application.analytics();
  return <div>
    <div className="flex flex-wrap items-center gap-3.5">
      <h1 className="text-[26px] font-bold tracking-tight">⚡ Auto Apply</h1>
      <Link href="/applications/new" className={`${buttonVariants()} ml-auto`}>+ Queue a role</Link>
    </div>
    <p className="mb-5 mt-1.5 text-[13px] text-muted-foreground">{s.today} applied today · {s.thisWeek} this week · {s.queue.length} in queue</p>
    <div className="grid items-start gap-3.5 xl:grid-cols-[1.6fr_1fr]">
      <div className="grid gap-3.5">
        <Card title="Batch status" hint="Tracking only — batches run when you say go">
          <div className="grid gap-2.5">
            <div className="flex items-center gap-3 rounded-[14px] border border-border bg-[#15151b] px-3.5 py-3">
              <Pill>Done</Pill><span className="text-[13px]"><b className="block">Today&apos;s batch — {s.today} submitted</b>
              <span className="text-xs text-muted-foreground">Relocation first, remote second · cloud browser</span></span><b className="ml-auto">{s.today}/{s.today}</b></div>
            <div className="flex items-center gap-3 rounded-[14px] border border-border bg-[#15151b] px-3.5 py-3">
              <Pill tone="amber">Queued</Pill><span className="text-[13px]"><b className="block">Saved queue — {s.queue.length} roles</b>
              <span className="text-xs text-muted-foreground">Drafts, pending and in-progress from your log</span></span></div>
            <div className="flex items-center gap-3 rounded-[14px] border border-border bg-[#15151b] px-3.5 py-3">
              <Pill tone="blue">Watching</Pill><span className="text-[13px]"><b className="block">Reply watcher</b>
              <span className="text-xs text-muted-foreground">{s.responses} responses tracked · new reply → Screening</span></span></div>
          </div>
        </Card>
        <Card title="Queue" hint="Saved roles waiting to go out">
          {s.queue.length ? s.queue.slice(0, 20).map(a => <div key={a.id} className="flex items-center gap-3 border-b border-[#1a1a20] py-3 last:border-0">
            <Pill tone="amber">{a.statusGroup}</Pill>
            <span className="min-w-0 text-[13px]"><Link href={`/applications/${a.id}`} className="block truncate font-semibold hover:text-[#d8ff3e]">{a.company}</Link>
            <span className="block truncate text-xs text-muted-foreground">{a.role} · {a.locationType || "—"}</span></span>
            <span className="ml-auto whitespace-nowrap text-xs text-muted-foreground">{formatDate(a.appliedAt)}</span></div>)
          : <p className="text-sm text-muted-foreground">Queue is empty. Add a role as Draft or Pending and it lands here.</p>}
        </Card>
        <Card title="Suggested next batch" hint="Researched, realistic, not yet applied">
          {SUGGESTED.map(r => <div key={r.name} className="flex items-center gap-3 border-b border-[#1a1a20] py-3 last:border-0">
            <Pill tone="grey">Queued</Pill><span className="text-[13px]"><b className="block">{r.name}</b>
            <span className="text-xs text-muted-foreground">{r.detail}</span></span></div>)}
        </Card>
      </div>
      <div className="grid gap-3.5">
        <Card title="Sources" hint="Where applications went">
          {s.sources.map(src => <div key={src.name} className="flex items-center gap-2.5 py-2 text-[13px]">
            <span className="w-36 truncate">{src.name}</span><Bar value={src.count} max={s.sources[0]?.count ?? 1} /><b className="w-8 text-right">{src.count}</b></div>)}
        </Card>
        <Card title="Rules locked" hint="Every batch follows these">
          {RULES.map(r => <p key={r} className="border-b border-[#1a1a20] py-2.5 text-[13px] leading-relaxed last:border-0">
            <span className="mr-2 text-[#d8ff3e]">✓</span>{r}</p>)}
        </Card>
      </div>
    </div>
  </div>;
}
