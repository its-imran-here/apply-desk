export type AnalyticsRow = {
  id: string; company: string; role: string; locationType: string;
  status: string; statusGroup: string; appliedAt: Date | null;
  updatedAt: Date; keyRequirements: string | null;
  jobLink: string | null; applyLink: string | null;
};
const DAY = 86400000;
export const PIPELINE = [
  { key: "Saved", groups: ["Draft", "Pending", "In progress", "Not submitted", "Other"], hint: "to review" },
  { key: "Applied", groups: ["Submitted"], hint: "waiting reply" },
  { key: "Screening", groups: ["In review"], hint: "in review" },
  { key: "Interview", groups: ["Interview"], hint: "prep ready" },
  { key: "Offer", groups: ["Offer"], hint: "goal" },
] as const;
const STACKS = ["React", "TypeScript", "Node.js", "NestJS", "Next.js", "PostgreSQL", "Docker", "AWS", "MongoDB", "GraphQL"];
function host(link: string | null) {
  if (!link) return null;
  try { return new URL(link).hostname.replace(/^www\./, ""); } catch { return null; }
}
export function computeAnalytics(rows: AnalyticsRow[], now = new Date()) {
  const count = (groups: readonly string[]) => rows.filter(r => groups.includes(r.statusGroup)).length;
  const submitted = count(["Submitted", "In review", "Interview", "Offer", "Rejected"]);
  const responses = count(["In review", "Interview", "Offer", "Rejected"]);
  const dated = rows.filter(r => r.appliedAt).sort((a, b) => a.appliedAt!.getTime() - b.appliedAt!.getTime());
  const todayKey = now.toISOString().slice(0, 10);
  const today = dated.filter(r => r.appliedAt!.toISOString().slice(0, 10) === todayKey).length;
  const thisWeek = dated.filter(r => now.getTime() - r.appliedAt!.getTime() < 7 * DAY && r.appliedAt!.getTime() <= now.getTime() + DAY).length;
  // weekly buckets
  const buckets = new Map<string, number>();
  for (const r of dated) {
    const d = new Date(r.appliedAt!); d.setUTCDate(d.getUTCDate() - d.getUTCDay());
    const k = d.toISOString().slice(0, 10); buckets.set(k, (buckets.get(k) ?? 0) + 1);
  }
  const timeline = [...buckets.entries()].sort().map(([date, n]) => ({ date, count: n }));
  const byDay = new Map<string, number>();
  for (const r of dated) { const k = r.appliedAt!.toISOString().slice(0, 10); byDay.set(k, (byDay.get(k) ?? 0) + 1); }
  const bestDay = [...byDay.entries()].sort((a, b) => b[1] - a[1])[0] ?? null;
  const groups = new Map<string, number>();
  for (const r of rows) groups.set(r.statusGroup, (groups.get(r.statusGroup) ?? 0) + 1);
  const remote = rows.filter(r => r.locationType.toLowerCase().includes("remote")).length;
  const locs = new Map<string, number>();
  for (const r of rows) {
    const first = (r.locationType.split(/[,/·|]/)[0] ?? "").trim();
    if (!first || /remote|hybrid|onsite|on-site/i.test(first) || first.length > 40) continue;
    locs.set(first, (locs.get(first) ?? 0) + 1);
  }
  const locations = [...locs.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, n]) => ({ name, count: n }));
  const stacks = STACKS.map(name => ({
    name,
    count: rows.filter(r => `${r.role} ${r.keyRequirements ?? ""}`.toLowerCase().includes(name.toLowerCase().replace(".js", ""))).length,
  })).filter(s => s.count > 0).sort((a, b) => b.count - a.count).slice(0, 6);
  const sourcesMap = new Map<string, number>();
  for (const r of rows) {
    const h = host(r.applyLink) ?? host(r.jobLink);
    const label = !h ? "Direct / email / form" : /greenhouse|ashby|lever|workable|bamboohr|teamtailor|recruitee|smartrecruiters/.test(h) ? "ATS" : h.includes("linkedin") ? "LinkedIn" : "Company sites";
    sourcesMap.set(label, (sourcesMap.get(label) ?? 0) + 1);
  }
  const awaiting = rows.filter(r => r.statusGroup === "Submitted" && r.appliedAt);
  const age = (r: AnalyticsRow) => Math.floor((now.getTime() - r.appliedAt!.getTime()) / DAY);
  const followUpsDue = awaiting.filter(r => age(r) >= 7 && age(r) <= 30).sort((a, b) => age(b) - age(a));
  const stale = awaiting.filter(r => age(r) > 30).sort((a, b) => age(b) - age(a));
  const upcoming = awaiting.filter(r => age(r) >= 0 && age(r) < 7).sort((a, b) => age(b) - age(a));
  const queue = rows.filter(r => ["Draft", "Pending", "In progress", "Not submitted"].includes(r.statusGroup));
  return {
    total: rows.length, submitted, responses,
    responseRate: submitted ? Math.round((responses / submitted) * 100) : null,
    interviews: count(["Interview"]), offers: count(["Offer"]),
    today, thisWeek, timeline,
    bestDay: bestDay ? { date: bestDay[0], count: bestDay[1] } : null,
    groups: [...groups.entries()].map(([name, n]) => ({ name, count: n })).sort((a, b) => b.count - a.count),
    remote, onsite: rows.length - remote, locations, stacks,
    sources: [...sourcesMap.entries()].map(([name, n]) => ({ name, count: n })).sort((a, b) => b.count - a.count),
    earliest: dated[0]?.appliedAt ?? null, latest: dated[dated.length - 1]?.appliedAt ?? null,
    recent: [...rows].sort((a, b) => (b.appliedAt?.getTime() ?? 0) - (a.appliedAt?.getTime() ?? 0)).slice(0, 8),
    pipeline: PIPELINE.map(stage => ({
      key: stage.key, hint: stage.hint,
      items: rows.filter(r => (stage.groups as readonly string[]).includes(r.statusGroup)),
    })),
    queue, followUpsDue, stale, upcoming,
    remindersDue: followUpsDue.length + queue.length,
  };
}
export type Analytics = ReturnType<typeof computeAnalytics>;
export function ageDays(appliedAt: Date | null, now = new Date()) {
  return appliedAt ? Math.max(0, Math.floor((now.getTime() - appliedAt.getTime()) / DAY)) : null;
}
