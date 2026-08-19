"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ShieldAlert } from "lucide-react";
import { AppNav } from "@/components/nav";
import { Skeleton } from "@/components/ui";
import { getSession, type Session } from "@/lib/data/store";

const ATHLETE_PATHS = ["/dashboard", "/assessment", "/performance", "/recommendations", "/profile"];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => { setSession(getSession()); }, []);
  useEffect(() => { setSession(getSession()); }, [pathname]);

  if (session === undefined) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-5 py-8">
        <Skeleton className="h-8 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" /></div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!session) {
    router.replace("/login");
    return null;
  }

  // Role-based access control
  const isCoachArea = pathname.startsWith("/coach");
  const isAdminArea = pathname.startsWith("/admin");
  if (isCoachArea && session.role !== "COACH") {
    router.replace(session.role === "ADMIN" ? "/admin" : "/dashboard");
    return null;
  }
  if (isAdminArea && session.role !== "ADMIN") {
    router.replace(session.role === "COACH" ? "/coach" : "/dashboard");
    return null;
  }
  if (session.role === "COACH" && ATHLETE_PATHS.some((p) => pathname.startsWith(p))) {
    router.replace("/coach");
    return null;
  }

  return (
    <div className="min-h-screen bg-zinc-50/50">
      <AppNav />
      <motion.main
        key={pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mx-auto max-w-7xl px-5 pb-24 pt-6 md:pb-10 md:pt-8"
      >
        {children}
      </motion.main>
      {/* footer note */}
      <footer className="no-print mx-auto max-w-7xl px-5 pb-6 pt-2 text-center text-xs text-zinc-400 md:pb-8">
        SPORTX · AI-assisted preliminary assessment · Prototype engine
      </footer>
    </div>
  );
}
