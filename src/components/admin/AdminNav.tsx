"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  ContactRound,
  ExternalLink,
  KanbanSquare,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";

const ITEMS = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/leads", label: "Leads", icon: KanbanSquare },
  { href: "/contacts", label: "Contacts", icon: ContactRound },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

function normalize(pathname: string): string {
  const p = pathname.replace(/^\/admin(?=\/|$)/, "") || "/";
  return p;
}

export function AdminNav({
  userName,
  role,
  siteUrl,
  logout,
}: {
  userName: string;
  role: string;
  siteUrl: string;
  logout: () => Promise<void>;
}) {
  const pathname = normalize(usePathname());
  const [open, setOpen] = useState(false);

  const nav = (
    <nav aria-label="Admin" className="flex flex-1 flex-col gap-1">
      {ITEMS.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm font-bold transition-colors",
              active ? "bg-[#E86439] text-white" : "text-white/75 hover:bg-white/10 hover:text-white"
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="space-y-2 border-t border-white/10 pt-4">
      <a
        href={siteUrl}
        target="_blank"
        rel="noreferrer"
        className="flex min-h-[40px] items-center gap-3 rounded-lg px-3 text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white"
      >
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
        View public site
      </a>
      <div className="px-3">
        <p className="truncate text-sm font-bold text-white">{userName}</p>
        <p className="text-[11px] uppercase tracking-wider text-[#61CE70]">{role}</p>
      </div>
      <form action={logout}>
        <button
          type="submit"
          className="flex min-h-[40px] w-full items-center gap-3 rounded-lg px-3 text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </button>
      </form>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between bg-[#0C1115] px-4 py-3 text-white lg:hidden">
        <span className="font-display-brand text-lg">Bray Admin</span>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 top-[58px] z-20 flex flex-col gap-4 bg-[#0C1115] p-4 lg:hidden">
          {nav}
          {footer}
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col gap-6 bg-[#0C1115] p-4 lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="px-3 pt-2">
          <p className="font-display-brand text-xl text-white">Bray Admin</p>
          <p className="text-[11px] uppercase tracking-wider text-white/50">Owner portal</p>
        </div>
        {nav}
        {footer}
      </aside>
    </>
  );
}
