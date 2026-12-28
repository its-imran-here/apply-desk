"use client";

import { MenuIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { ThemeToggle } from "~/components/theme-toggle";
import { Button } from "~/components/ui/button";
import { signOutAction } from "~/server/auth/actions";
import { cn } from "~/lib/utils";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/applications", label: "Applications" },
  { href: "/applications/new", label: "New application" },
  { href: "/import", label: "Import" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/applications/new") return pathname === "/applications/new";
  if (href === "/applications") {
    return (
      pathname === "/applications" ||
      /^\/applications\/(?!new(?:\/|$))/.test(pathname)
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-3">
      <span className="grid size-9 place-items-center rounded-lg bg-primary font-heading text-base text-primary-foreground">
        Ad
      </span>
      <span>
        <span className="block font-heading text-lg leading-none">
          Apply Desk
        </span>
        <span className="text-xs text-muted-foreground">Your job hunt</span>
      </span>
    </Link>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="grid gap-1">
      {links.map((link) => {
        const active = isActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-lg px-3 py-2 text-sm transition-colors",
              active
                ? "bg-primary/15 font-medium text-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function Account({ email }: { email: string }) {
  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-xs text-muted-foreground" title={email}>
          {email}
        </p>
        <ThemeToggle />
      </div>
      <form action={signOutAction}>
        <Button type="submit" variant="outline" className="w-full">
          Sign out
        </Button>
      </form>
    </div>
  );
}

export function Shell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col justify-between border-r border-sidebar-border bg-sidebar/90 px-4 py-5 pb-16 lg:flex">
        <div className="grid gap-8">
          <Brand />
          <NavLinks />
        </div>
        <Account email={email} />
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-background/85 px-4 py-3 backdrop-blur lg:hidden">
          <Brand />
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <XIcon /> : <MenuIcon />}
          </Button>
        </header>
        {open ? (
          <div className="border-b border-border bg-sidebar px-4 py-4 lg:hidden">
            <NavLinks onNavigate={() => setOpen(false)} />
            <div className="mt-4">
              <Account email={email} />
            </div>
          </div>
        ) : null}
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
