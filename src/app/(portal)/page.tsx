import Link from "next/link";
import { AreaChart, Bar, Card, Donut, Pill } from "~/components/charts";
import { StatusBadge } from "~/components/status-badge";
import { buttonVariants } from "~/components/ui/button";
import { formatDate } from "~/lib/dates";
import { auth } from "~/server/auth";
import { api } from "~/trpc/server";
export const metadata = { title: "Dashboard" };
export default async function DashboardPage() {
  const [s, session] = await Promise.all([api.application.analytics(), auth()]);
  const firstName = session?.user?.name?.split(" ")[0];
  const first = firstName ?? "there";
  const hour = new Date().getUTCHours() + 6;
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const span = s.earliest && s.latest ? `${formatDate(s.earliest)} – ${formatDate(s.latest)}` : "";
  const kpis = [
    { label: "Total tracked", num: s.total, delta: s.today ? `▲ ${s.today} today` : `${s.thisWeek} this week` },
    { label: "Submitted", num: s.submitted, delta: s.today ? `▲ ${s.today} today` : "waiting on replies" },
    { label: "Response rate", num: s.responseRate === null ? "—" : `${s.responseRate}%`, delta: s.responses ? `${s.responses} replies so far` : "Replies will land here" },
    { label: "Interviews", num: s.interviews, delta: s.offers ? `${s.offers} offer(s)` : "Next: watch inbox, prep proof pack" },
  ];
  return <div>
    <div className="flex flex-wrap items-center gap-3.5">
      <h1 className="text-[26px] font-bold tracking-tight">{greet}, <em className="font-heading font-normal italic text-[#d8ff3e]">{first}</em></h1>
      <form action="/applications" className="ml-auto flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-border bg-[#131318] px-3.5 py-2.5 sm:max-w-[360px]">
        <span aria-hidden className="text-muted-foreground">⌕</span>
        <input name="q" placeholder="Search company, role, city…" className="w-full bg-transparent text-[13px] outline-none placeholder:text-muted-foreground" />
        <kbd className="text-[11px] text-muted-foreground">⌘K</kbd>
      </form>
      <Link href="/import" className={buttonVariants({ variant: "outline" })}>⤓ Import CSV</Link>
      <Link href="/applications/new" className={buttonVariants()}>+ Add application</Link>
    </div>
    <p className="mb-5 mt-1.5 text-[13px] text-muted-foreground">{s.total} applications{span ? ` · ${span}` : ""} · Updated just now</p>
    {s.total === 0 ? <Card title="The log is empty" hint="Add your first application, or import a CSV you already keep.">
      <Link href="/import" className={buttonVariants()}>Import a CSV</Link></Card> : <>
    <section className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map(k => <div key={k.label} className="rounded-[18px] border border-border bg-card p-[18px]">
        <label className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">{k.label}</label>
        <div className="mb-1 mt-2 text-[38px] font-extrabold leading-none tracking-tight">{k.num}</div>
        <div className="text-xs font-semibold text-[#d8ff3e]">{k.delta}</div></div>)}
    </section>
    <div className="mt-3.5 grid gap-3.5 xl:grid-cols-[1.6fr_1fr]">
      <Card title="Applications over time" hint={`Weekly volume${s.bestDay ? ` · best day ${formatDate(new Date(`${s.bestDay.date}T12:00:00Z`))} (${s.bestDay.count})` : ""}`}>
        <AreaChart data={s.timeline} /></Card>
      <Card title="Status breakdown" hint={`All ${s.total} tracked`}>
        <Donut slices={s.groups.slice(0, 6)} center={String(s.total)} sub="applications" /></Card>
    </div>
    <Card title="Pipeline" hint="Where everything stands right now" className="mt-3.5">
      <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-5">
        {s.pipeline.map(stage => <Link key={stage.key} href="/pipeline" className="rounded-[14px] border border-border bg-[#15151b] p-3.5 transition-colors hover:border-[#d8ff3e]/50">
          <label className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">{stage.key}</label>
          <div className="mb-2 mt-1.5 text-[26px] font-extrabold leading-none">{stage.items.length}</div>
          <Pill tone={stage.key === "Applied" ? "lime" : stage.key === "Interview" ? "amber" : stage.key === "Screening" ? "blue" : "grey"}>{stage.hint}</Pill>
        </Link>)}
      </div>
    </Card>
    <div className="mt-3.5 grid gap-3.5 xl:grid-cols-[1.6fr_1fr]">
      <Card title="Recent applications" hint="Latest first">
        <div className="overflow-x-auto"><table className="w-full min-w-[520px] text-[13px]">
          <thead><tr className="border-b border-border text-left text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
            <th className="px-1.5 py-2">Company</th><th className="px-1.5 py-2">Location</th><th className="px-1.5 py-2">Status</th><th className="px-1.5 py-2">Date</th></tr></thead>
          <tbody>{s.recent.map(a => <tr key={a.id} className="border-b border-[#1a1a20] last:border-0">
            <td className="px-1.5 py-2.5"><Link href={`/applications/${a.id}`} className="flex items-center gap-2.5">
              <i className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-[#1c1c22] text-[13px] font-extrabold not-italic text-[#d8ff3e]">{a.company.charAt(0).toUpperCase()}</i>
              <span><b className="block">{a.company}</b><span className="text-xs text-muted-foreground">{a.role}</span></span></Link></td>
            <td className="px-1.5 py-2.5 text-muted-foreground">{a.locationType || "—"}</td>
            <td className="px-1.5 py-2.5"><StatusBadge status={a.status} group={a.statusGroup} /></td>
            <td className="whitespace-nowrap px-1.5 py-2.5 text-muted-foreground">{formatDate(a.appliedAt)}</td></tr>)}</tbody>
        </table></div>
        <Link href="/applications" className="mt-3 inline-block text-sm font-semibold text-[#d8ff3e] hover:underline">All applications →</Link>
      </Card>
      <Card title="Insights" hint="What the data says">
        {[
          ["⚡", s.bestDay ? `Best day: ${s.bestDay.count} applications` : "Keep the batches coming", "Realistic companies win — SMEs and mid-size, not big tech."],
          ["◎", `${s.remote} remote · ${s.onsite} location-based`, "Relocation is the priority lane; remote is the second lane."],
          ["◷", `${s.followUpsDue.length} follow-ups due`, s.followUpsDue.length ? "No reply in 7+ days — polite nudge time." : "Nothing stale yet. Reminders queue automatically."],
          ["✉", `${s.responses} responses tracked`, "Move replies to Screening so the funnel stays honest."],
        ].map(([ic, title, body]) => <div key={title} className="flex gap-3 border-b border-[#1a1a20] py-3 last:border-0">
          <span className="grid size-[34px] shrink-0 place-items-center rounded-[10px] bg-[#1e2a10] text-[#d8ff3e]">{ic}</span>
          <span><b className="block text-[13px]">{title}</b><span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{body}</span></span></div>)}
      </Card>
    </div>
    <div className="mt-3.5 grid gap-3.5 lg:grid-cols-3">
      <Card title="Top locations" hint="From your log">
        {s.locations.length ? s.locations.map(l => <div key={l.name} className="flex items-center gap-2.5 py-2 text-[13px]">
          <span className="w-28 truncate">{l.name}</span><Bar value={l.count} max={s.locations[0]!.count} /><b className="w-8 text-right">{l.count}</b></div>)
          : <p className="text-sm text-muted-foreground">No locations recorded yet.</p>}
      </Card>
      <Card title="Remote vs location" hint="Strategy split">
        <Donut slices={[{ name: "Location / relocation", count: s.onsite }, { name: "Remote", count: s.remote }]}
          center={`${s.total ? Math.round((s.onsite / s.total) * 100) : 0}%`} sub="location-based" />
      </Card>
      <Card title="Top stacks asked" hint="From job requirements">
        {s.stacks.length ? s.stacks.map(st => <div key={st.name} className="flex items-center gap-2.5 py-2 text-[13px]">
          <span className="w-28 truncate">{st.name}</span><Bar value={st.count} max={s.stacks[0]!.count} /><b className="w-8 text-right">{st.count}</b></div>)
          : <p className="text-sm text-muted-foreground">Add requirements to see stack demand.</p>}
      </Card>
    </div>
    <div className="mt-3.5 grid gap-3.5 xl:grid-cols-2">
      <Card title="⚡ Auto-apply tracking" hint={`${s.today} applied today · ${s.queue.length} in queue`}>
        <div className="grid gap-2.5">
          <div className="flex items-center gap-3 rounded-[14px] border border-border bg-[#15151b] px-3.5 py-3">
            <Pill>Done</Pill><span className="text-[13px]"><b className="block">Today&apos;s batch — {s.today} submitted</b><span className="text-xs text-muted-foreground">Relocation first, remote second</span></span>
            <b className="ml-auto">{s.today}/{s.today}</b></div>
          <div className="flex items-center gap-3 rounded-[14px] border border-border bg-[#15151b] px-3.5 py-3">
            <Pill tone="amber">Queued</Pill><span className="text-[13px]"><b className="block">Next batch — {s.queue.length} saved roles</b><span className="text-xs text-muted-foreground">Drafts &amp; pending waiting to go out</span></span>
            <Link href="/auto-apply" className={`${buttonVariants({ size: "sm" })} ml-auto`}>Open queue</Link></div>
        </div>
      </Card>
      <Card title="◷ Reminders & follow-ups" hint="Due now · stale · upcoming">
        {[
          [`${s.followUpsDue.length} follow-up nudges due`, "Submitted 7–30 days ago, no reply yet", "amber", "Due"],
          [`${s.stale.length} stale over 30 days`, "Archive or send a final nudge", "grey", "Review"],
          [`${s.upcoming.length} going stale this week`, "Recent submissions hit day 7 soon", "blue", "Soon"],
        ].map(([title, body, tone, label]) => <div key={title} className="flex items-center justify-between gap-3 border-b border-[#1a1a20] py-3 last:border-0">
          <span className="text-[13px]"><b className="block">{title}</b><span className="text-xs text-muted-foreground">{body}</span></span>
          <Pill tone={tone as "amber" | "grey" | "blue"}>{label}</Pill></div>)}
        <Link href="/reminders" className="mt-3 inline-block text-sm font-semibold text-[#d8ff3e] hover:underline">Open reminders →</Link>
      </Card>
    </div></>}
  </div>;
}
