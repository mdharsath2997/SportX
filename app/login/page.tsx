"use client";

import { useRouter } from "next/navigation";
import { ShieldCheck, User, Users } from "lucide-react";
import { Logo } from "@/components/logo";
import { Card, Badge, buttonVariants } from "@/components/ui";
import { DEMO_USERS } from "@/lib/data/seed";
import { setSession } from "@/lib/data/store";
import { cn } from "@/lib/utils";

const roles = [
  { role: "ATHLETE" as const, title: "Athlete", desc: "Run assessments, track performance, get recommendations.", icon: User, user: DEMO_USERS.ATHLETE, target: "/dashboard" },
  { role: "COACH" as const, title: "Coach / Scout", desc: "Discover talent, compare athletes, review analytics.", icon: Users, user: DEMO_USERS.COACH, target: "/coach" },
  { role: "ADMIN" as const, title: "Admin", desc: "Platform overview, users, assessments and analytics.", icon: ShieldCheck, user: DEMO_USERS.ADMIN, target: "/admin" }
];

export default function LoginPage() {
  const router = useRouter();

  function enter(role: "ATHLETE" | "COACH" | "ADMIN", target: string) {
    const u = DEMO_USERS[role];
    setSession({ role, userId: u.id, name: u.name, email: u.email });
    router.push(target);
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-50/60 px-5 py-12">
      <div className="w-full max-w-md text-center">
        <a href="/" className="inline-block" aria-label="SPORTX home"><Logo /></a>
        <p className="mt-2 text-sm text-zinc-500">Discover Potential. Develop Talent.</p>
        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-zinc-900">Sign in</h1>
        <p className="mt-1 text-sm text-zinc-500">Demo Mode — one click, no password required.</p>

        <div className="mt-8 space-y-4 text-left">
          {roles.map((r) => (
            <Card key={r.role} className="flex items-center gap-4 p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <r.icon className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-zinc-900">{r.title}</p>
                <p className="truncate text-xs text-zinc-400">{r.user.email}</p>
                <p className="mt-0.5 text-xs text-zinc-500">{r.desc}</p>
              </div>
              <button onClick={() => enter(r.role, r.target)} className={cn(buttonVariants({ variant: "dark", size: "sm" }), "shrink-0")}>
                Enter
              </button>
            </Card>
          ))}
        </div>

        <Badge tone="indigo" className="mt-8">Demo data is fictional · No real credentials stored</Badge>
      </div>
    </main>
  );
}
