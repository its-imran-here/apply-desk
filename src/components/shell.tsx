"use client";
import { BarChart3, Bell, Download, KanbanSquare, LayoutDashboard, ListTodo, Menu, Settings, X, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "~/components/ui/button";
import { signOutAction } from "~/server/auth/actions";
import { cn } from "~/lib/utils";

export type ShellStats = { total: number; queued: number; remindersDue: number; thisWeek: number };
const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/applications", label: "Applications", icon: ListTodo, badge: "total" },
  { href: "/pipeline", label: "Pipeline", icon: KanbanSquare },
  { href: "/auto-apply", label: "Auto Apply", icon: Zap, badge: "queued" },
  { href: "/reminders", label: "Reminders", icon: Bell, badge: "remindersDue" },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/import", label: "Import / Export", icon: Download },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;
function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/applications") return pathname.startsWith("/applications");
  return pathname === href || pathname.startsWith(`${href}/`);
}
function Brand() {
  return <Link href="/" className="block px-2.5 pb-5 pt-1">
    <span className="text-xl font-extrabold tracking-tight"><span className="text-[#d8ff3e]">&lt;/&gt;</span> Apply<span className="text-[#d8ff3e]">Desk</span></span>
    <span className="mt-0.5 block text-[11px] font-medium text-muted-foreground">Track every application</span>
  </Link>;
}
function Nav({ stats, onNavigate }: { stats: ShellStats; onNavigate?: () => void }) {
  const pathname = usePathname();
  return <nav className="grid gap-1">{links.map(link => {
    const active = isActive(pathname, link.href);
    const badge = "badge" in link ? stats[link.badge] : null;
    return <Link key={link.href} href={link.href} onClick={onNavigate} aria-current={active ? "page" : undefined}
      className={cn("flex items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-sm font-medium transition-colors",
        active ? "bg-[#d8ff3e] font-bold text-[#0a0a0c]" : "text-[#b9b9c2] hover:bg-[#15151a] hover:text-white")}>
      <link.icon className="size-4 shrink-0" />{link.label}
      {badge !== null && badge > 0 ? <span className={cn("ml-auto rounded-full px-[7px] py-0.5 text-[11px] font-bold", active ? "bg-[#0a0a0c] text-[#d8ff3e]" : "bg-[#26262e] text-[#d8ff3e]")}>{badge}</span> : null}
    </Link>;
  })}</nav>;
}
function SideFoot({ stats, name, email }: { stats: ShellStats; name: string; email: string }) {
  const pct = Math.min(100, Math.round((stats.thisWeek / 40) * 100));
  return <div className="mt-auto grid gap-4">
    <div className="rounded-[14px] border border-border bg-[#131318] p-3.5">
      <b className="text-[13px]">Weekly goal</b>
      <p className="mb-2.5 mt-1 text-xs leading-relaxed text-muted-foreground">{stats.thisWeek} of 40 applications this week. Relocation first, remote second.</p>
      <div className="h-1.5 overflow-hidden rounded-full bg-[#26262e]"><div className="h-full rounded-full bg-[#d8ff3e]" style={{ width: `${pct}%` }} /></div>
    </div>
    <div className="flex items-center gap-2.5 px-2.5">
      <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-[#d8ff3e] text-[13px] font-extrabold text-[#0a0a0c]">{(name || email || "?").charAt(0).toUpperCase()}</span>
      <span className="min-w-0"><b className="block truncate text-[13px]">{name || "You"}</b><span className="block truncate text-[11px] text-muted-foreground" title={email}>{email}</span></span>
    </div>
    <form action={signOutAction}><Button type="submit" variant="outline" className="w-full">Sign out</Button></form>
  </div>;
}
export function Shell({ email, name, stats, children }: { email: string; name: string; stats: ShellStats; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);
  return <div className="min-h-screen lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
    <aside className="sticky top-0 hidden h-screen flex-col border-r border-sidebar-border bg-sidebar px-4 py-[22px] lg:flex">
      <Brand /><Nav stats={stats} /><SideFoot stats={stats} name={name} email={email} />
    </aside>
    <div className="min-w-0">
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-background/90 px-4 py-2 backdrop-blur lg:hidden">
        <Brand />
        <Button type="button" variant="outline" size="icon" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(v => !v)}>{open ? <X /> : <Menu />}</Button>
      </header>
      {open ? <div className="border-b border-border bg-sidebar px-4 py-4 lg:hidden">
        <Nav stats={stats} onNavigate={() => setOpen(false)} />
        <div className="mt-4"><SideFoot stats={stats} name={name} email={email} /></div>
      </div> : null}
      <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-[26px] lg:py-[22px]">{children}</main>
    </div>
  </div>;
}
