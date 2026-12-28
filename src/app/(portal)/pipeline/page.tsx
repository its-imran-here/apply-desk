import Link from "next/link";
import { Pill } from "~/components/charts";
import { formatDate } from "~/lib/dates";
import { api } from "~/trpc/server";
export const metadata = { title: "Pipeline" };
export default async function PipelinePage() {
  const s = await api.application.analytics();
  return <div>
    <h1 className="text-[26px] font-bold tracking-tight">Pipeline</h1>
    <p className="mb-5 mt-1.5 text-[13px] text-muted-foreground">{s.total} tracked · {s.submitted} submitted · {s.responses} responses · {s.interviews} interviews</p>
    <div className="grid items-start gap-3.5 md:grid-cols-2 xl:grid-cols-5">
      {s.pipeline.map(stage => <section key={stage.key} className="rounded-[18px] border border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">{stage.key}</h2>
          <Pill tone={stage.key === "Applied" ? "lime" : "grey"}>{stage.items.length}</Pill>
        </div>
        <div className="mt-3 grid gap-2">
          {stage.items.slice(0, 12).map(a => <Link key={a.id} href={`/applications/${a.id}`}
            className="rounded-xl border border-border bg-[#15151b] p-3 transition-colors hover:border-[#d8ff3e]/50">
            <b className="block text-[13px]">{a.company}</b>
            <span className="mt-0.5 block text-xs text-muted-foreground">{a.role}</span>
            <span className="mt-1.5 block text-[11px] text-muted-foreground">{a.locationType || "—"} · {formatDate(a.appliedAt)}</span>
          </Link>)}
          {stage.items.length > 12 ? <Link href="/applications" className="text-xs font-semibold text-[#d8ff3e] hover:underline">+{stage.items.length - 12} more →</Link> : null}
          {!stage.items.length ? <p className="text-xs text-muted-foreground">Nothing here yet.</p> : null}
        </div>
      </section>)}
    </div>
  </div>;
}
