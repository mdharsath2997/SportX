"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  House, Activity, BarChart3, User, Users, Medal, Sparkles, Bell, LogOut, LayoutDashboard, TrendingUp
} from "lucide-react";
import { Logo } from "@/components/logo";
import { clearSession, getSession, type Session } from "@/lib/data/store";
import { cn } from "@/lib/utils";

interface NavItem { href: string; label: string; icon: React.ComponentType<{ className?: string }>; }

const ATHLETE_NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: House },
  { href: "/assessment", label: "Assessments", icon: Activity },
  { href: "/performance", label: "Performance", icon: BarChart3 },
  { href: "/recommendations", label: "Recommendations", icon: Sparkles },
  { href: "/profile", label: "Profile", icon: User }
];

const COACH_NAV: NavItem[] = [
  { href: "/coach", label: "Home", icon: House },
  { href: "/coach/athletes", label: "Athletes", icon: Users },
  { href: "/coach/rankings", label: "Rankings", icon: Medal },
  { href: "/coach/analytics", label: "Analytics", icon: TrendingUp },
  { href: "/coach/compare", label: "Compare", icon: BarChart3 },
  { href: "/profile", label: "Profile", icon: User }
];

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Platform", icon: LayoutDashboard },
  { href: "/admin", label: "Analytics", icon: BarChart3 },
  { href: "/profile", label: "Profile", icon: User }
];

function navFor(role: string): NavItem[] {
  if (role === "COACH") return COACH_NAV;
  if (role === "ADMIN") return ADMIN_NAV;
  return ATHLETE_NAV;
}

function isActive(pathname: string, href: string) {
  if (href === "/coach") return pathname === "/coach";
  return pathname.startsWith(href);
}

const NOTIFICATIONS = [
  { id: "n1", title: "New assessment available", body: "Agility assessment is now unlocked for you.", time: "2h ago" },
  { id: "n2", title: "Coach viewed your profile", body: "Coach Meera reviewed your latest assessment.", time: "1d ago" }
];

export function AppNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [open, setOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setSession(getSession()); }, []);
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (!session) return null;
  const items = navFor(session.role);
  const bottom = items.filter((i) => i.href !== "/coach/compare" && i.href !== "/recommendations");
  const initials = session.name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

  return (
    <>
      {/* Desktop top bar */}
      <header className="no-print sticky top-0 z-40 hidden border-b border-zinc-200 bg-white/90 backdrop-blur md:block">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <Link href={session.role === "COACH" ? "/coach" : session.role === "ADMIN" ? "/admin" : "/dashboard"} aria-label="SPORTX home">
              <Logo />
            </Link>
            <nav aria-label="Primary" className="flex items-center gap-1">
              {items.map((item) => (
                <Link
                  key={item.href + item.label}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive(pathname, item.href) ? "bg-indigo-50 text-indigo-700" : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                  )}
                >
                  <item.icon className="h-4 w-4" aria-hidden />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative" ref={bellRef}>
              <button
                onClick={() => setOpen((v) => !v)}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
                aria-label="Notifications"
                aria-expanded={open}
              >
                <Bell className="h-4.5 w-4.5 h-[18px] w-[18px]" aria-hidden />
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-indigo-600" />
              </button>
              {open && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-zinc-200 bg-white p-2 shadow-pop">
                  <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">Notifications</p>
                  {NOTIFICATIONS.map((n) => (
                    <div key={n.id} className="rounded-lg px-3 py-2.5 hover:bg-zinc-50">
                      <p className="text-sm font-medium text-zinc-900">{n.title}</p>
                      <p className="text-xs text-zinc-500">{n.body}</p>
                      <p className="mt-0.5 text-[11px] text-zinc-400">{n.time}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => { clearSession(); router.push("/login"); }}
              className="flex h-9 items-center gap-2 rounded-lg px-2 text-sm text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
              aria-label="Sign out"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">{initials}</span>
              <span className="hidden lg:block">{session.name.split(" ")[0]}</span>
              <LogOut className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile top bar */}
      <header className="no-print sticky top-0 z-40 flex h-14 items-center justify-between border-b border-zinc-200 bg-white/90 px-4 backdrop-blur md:hidden">
        <Link href="/dashboard" aria-label="SPORTX home"><Logo /></Link>
        <button
          onClick={() => { clearSession(); router.push("/login"); }}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500"
          aria-label="Sign out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </header>

      {/* Mobile bottom nav */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/95 backdrop-blur md:hidden" aria-label="Mobile">
        <div className="grid grid-cols-4">
          {bottom.slice(0, 4).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium",
                isActive(pathname, item.href) ? "text-indigo-700" : "text-zinc-500"
              )}
            >
              <item.icon className="h-5 w-5" aria-hidden />
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
