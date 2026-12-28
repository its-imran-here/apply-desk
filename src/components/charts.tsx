export const PALETTE = ["#d8ff3e", "#5a5a66", "#ffc857", "#7ab8ff", "#a8cc2e", "#ff8a7a", "#b49aff", "#4dd0c4"];
export function Card({ title, hint, children, className = "" }: { title: string; hint?: string; children: React.ReactNode; className?: string }) {
  return <section className={`rounded-[18px] border border-border bg-card p-[18px] ${className}`}>
    <h3 className="text-[15px] font-semibold tracking-tight">{title}</h3>
    {hint ? <p className="mb-3.5 mt-1 text-xs text-muted-foreground">{hint}</p> : <div className="mb-3" />}
    {children}</section>;
}
export function Pill({ children, tone = "lime" }: { children: React.ReactNode; tone?: "lime" | "grey" | "amber" | "blue" }) {
  const tones = { lime: "bg-[#1e2a10] text-[#d8ff3e]", grey: "bg-[#22222a] text-[#b9b9c2]", amber: "bg-[#2e2410] text-[#ffc857]", blue: "bg-[#12233a] text-[#7ab8ff]" };
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${tones[tone]}`}>{children}</span>;
}
export function Bar({ value, max }: { value: number; max: number }) {
  return <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#26262e]"><span className="block h-full rounded-full bg-[#d8ff3e]" style={{ width: `${max ? Math.max(4, (value / max) * 100) : 0}%` }} /></span>;
}
export function AreaChart({ data }: { data: { date: string; count: number }[] }) {
  if (!data.length) return <p className="text-sm text-muted-foreground">No dated applications yet.</p>;
  const W = 640, H = 220, max = Math.max(...data.map(d => d.count), 1);
  const pts = data.map((d, i) => [40 + (data.length === 1 ? 290 : (i / (data.length - 1)) * 580), 190 - (d.count / max) * 160] as const);
  const line = pts.map(p => p.join(",")).join(" ");
  const fmt = (s: string) => new Date(`${s}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  return <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Applications over time">
    <defs><linearGradient id="adg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d8ff3e" stopOpacity=".35" /><stop offset="1" stopColor="#d8ff3e" stopOpacity="0" /></linearGradient></defs>
    {[20, 80, 140, 190].map(y => <line key={y} x1="40" x2="620" y1={y} y2={y} stroke="#22222a" />)}
    <polygon points={`40,190 ${line} 620,190`} fill="url(#adg)" />
    <polyline points={line} fill="none" stroke="#d8ff3e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="3.5" fill="#d8ff3e"><title>{`${fmt(data[i]!.date)}: ${data[i]!.count}`}</title></circle>)}
    <text x="40" y="214" fill="#8a8a93" fontSize="11">{fmt(data[0]!.date)}</text>
    <text x="620" y="214" textAnchor="end" fill="#8a8a93" fontSize="11">{fmt(data[data.length - 1]!.date)}</text>
    <text x="620" y="18" textAnchor="end" fill="#d8ff3e" fontSize="12" fontWeight="700">peak {max}/week</text>
  </svg>;
}
export function Donut({ slices, center, sub }: { slices: { name: string; count: number }[]; center: string; sub: string }) {
  const total = slices.reduce((a, s) => a + s.count, 0) || 1;
  const C = 2 * Math.PI * 78; let offset = 0;
  return <div>
    <svg viewBox="0 0 200 200" className="mx-auto block w-[170px]" role="img" aria-label={sub}>
      <circle cx="100" cy="100" r="78" fill="none" stroke="#22222a" strokeWidth="26" />
      {slices.map((s, i) => { const len = (s.count / total) * C; const el = <circle key={s.name} cx="100" cy="100" r="78" fill="none" stroke={PALETTE[i % PALETTE.length]} strokeWidth="26" strokeDasharray={`${len} ${C}`} strokeDashoffset={-offset} transform="rotate(-90 100 100)"><title>{`${s.name}: ${s.count}`}</title></circle>; offset += len; return el; })}
      <text x="100" y="100" textAnchor="middle" fill="#fff" fontSize="28" fontWeight="800">{center}</text>
      <text x="100" y="122" textAnchor="middle" fill="#8a8a93" fontSize="11">{sub}</text>
    </svg>
    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#b9b9c2]">
      {slices.map((s, i) => <span key={s.name}><i className="mr-1.5 inline-block size-[9px] rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />{s.name} {s.count}</span>)}
    </div></div>;
}
