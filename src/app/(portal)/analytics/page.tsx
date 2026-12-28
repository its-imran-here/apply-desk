import { AreaChart, Bar, Card, Donut, Pill } from "~/components/charts";
import { formatDate } from "~/lib/dates";
import { api } from "~/trpc/server";
export const metadata = { title: "Analytics" };
export default async function AnalyticsPage() {
  const s = await api.application.analytics();
  const funnel = [
    { name: "Tracked", count: s.total }, { name: "Submitted", count: s.submitted },
    { name: "Responses", count: s.responses }, { name: "Interviews", count: s.interviews },
    { name: "Offers", count: s.offers },
  ];
  return <div>
    <h1 className="text-[26px] font-bold tracking-tight">Analytics</h1>
    <p className="mb-5 mt-1.5 text-[13px] text-muted-foreground">
      {s.total} applications{s.earliest && s.latest ? ` · ${formatDate(s.earliest)} – ${formatDate(s.latest)}` : ""}
      {s.bestDay ? ` · best day ${s.bestDay.count} on ${formatDate(new Date(`${s.bestDay.date}T12:00:00Z`))}` : ""}</p>
    <div className="grid gap-3.5 xl:grid-cols-[1.6fr_1fr]">
      <Card title="Applications over time" hint="Weekly volume"><AreaChart data={s.timeline} /></Card>
      <Card title="Status breakdown" hint={`All ${s.total} tracked`}>
        <Donut slices={s.groups.slice(0, 7)} center={String(s.total)} sub="applications" /></Card>
    </div>
    <Card title="Funnel" hint="Tracked → submitted → response → interview → offer" className="mt-3.5">
      {funnel.map(f => <div key={f.name} className="flex items-center gap-3 py-2 text-[13px]">
        <span className="w-28">{f.name}</span><Bar value={f.count} max={Math.max(s.total, 1)} />
        <b className="w-12 text-right">{f.count}</b>
        <span className="w-14 text-right text-xs text-muted-foreground">{s.total ? `${Math.round((f.count / s.total) * 100)}%` : "—"}</span></div>)}
      <p className="mt-2 text-xs text-muted-foreground">Response rate {s.responseRate === null ? "—" : `${s.responseRate}% of submitted`} · {s.today} today · {s.thisWeek} this week</p>
    </Card>
    <div className="mt-3.5 grid gap-3.5 lg:grid-cols-3">
      <Card title="Top locations" hint="From your log">
        {s.locations.length ? s.locations.map(l => <div key={l.name} className="flex items-center gap-2.5 py-2 text-[13px]">
          <span className="w-28 truncate">{l.name}</span><Bar value={l.count} max={s.locations[0]!.count} /><b className="w-8 text-right">{l.count}</b></div>)
        : <p className="text-sm text-muted-foreground">No locations recorded yet.</p>}</Card>
      <Card title="Remote vs location" hint="Strategy split">
        <Donut slices={[{ name: "Location / relocation", count: s.onsite }, { name: "Remote", count: s.remote }]}
          center={`${s.total ? Math.round((s.onsite / s.total) * 100) : 0}%`} sub="location-based" /></Card>
      <Card title="Top stacks asked" hint="From job requirements">
        {s.stacks.length ? s.stacks.map(st => <div key={st.name} className="flex items-center gap-2.5 py-2 text-[13px]">
          <span className="w-28 truncate">{st.name}</span><Bar value={st.count} max={s.stacks[0]!.count} /><b className="w-8 text-right">{st.count}</b></div>)
        : <p className="text-sm text-muted-foreground">Add requirements to see stack demand.</p>}</Card>
    </div>
    <div className="mt-3.5 grid gap-3.5 xl:grid-cols-2">
      <Card title="Sources" hint="Where applications went">
        {s.sources.map(src => <div key={src.name} className="flex items-center gap-2.5 py-2 text-[13px]">
          <span className="w-36 truncate">{src.name}</span><Bar value={src.count} max={s.sources[0]?.count ?? 1} /><b className="w-8 text-right">{src.count}</b></div>)}</Card>
      <Card title="Health" hint="Queue and follow-up load">
        {[
          [`${s.queue.length} in queue`, "Drafts & pending waiting to go out", "amber"],
          [`${s.followUpsDue.length} follow-ups due`, "7–30 days, no reply", "amber"],
          [`${s.stale.length} stale >30 days`, "Archive or final nudge", "grey"],
          [`${s.upcoming.length} fresh this week`, "Hit day 7 soon", "blue"],
        ].map(([t, b, tone]) => <div key={t} className="flex items-center justify-between gap-3 border-b border-[#1a1a20] py-3 last:border-0">
          <span className="text-[13px]"><b className="block">{t}</b><span className="text-xs text-muted-foreground">{b}</span></span>
          <Pill tone={tone as "amber" | "grey" | "blue"}>{tone === "amber" ? "Act" : tone === "blue" ? "Soon" : "Review"}</Pill></div>)}
      </Card>
    </div>
  </div>;
}
