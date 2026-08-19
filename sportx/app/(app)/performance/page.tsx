"use client";

import Link from "next/link";
import { Activity, AlertTriangle, Check, Sparkles } from "lucide-react";
import { Card, CardHeader, CardContent, Badge, EmptyState, buttonVariants } from "@/components/ui";
import { TrendChart, SkillRadar } from "@/components/charts";
import { getSession, getAthlete, listAssessments } from "@/lib/data/store";
import { formatDate } from "@/lib/utils";

export default function PerformancePage() {
  const session = getSession();
  const athlete = session?.role === "ATHLETE" ? getAthlete(session.userId) : undefined;
  const assessments = athlete ? listAssessments(athlete.id) : [];
  const latest = assessments[0];

  if (!latest) {
    return (
      <EmptyState
        icon={<Activity className="h-8 w-8" />}
        title="No performance data yet"
        description="Complete your first assessment to unlock analytics."
        action={<Link href="/assessment" className={buttonVariants({ variant: "primary" })}>Start Your First Assessment</Link>}
      />
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">Performance analytics</h1>
        <p className="mt-1 text-sm text-zinc-500">{assessments.length} assessments · last updated {formatDate(latest.createdAt)}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <CardHeader title="Performance over time" subtitle="Overall talent score across assessments" className="px-0 pt-0" />
          <CardContent className="px-0 pb-0">
            <TrendChart data={assessments.slice().reverse().map((a, i) => ({ label: `A${i + 1}`, score: a.overallScore }))} />
          </CardContent>
        </Card>

        <Card className="p-5">
          <CardHeader title="Skill breakdown" subtitle="Latest assessment radar" className="px-0 pt-0" />
          <CardContent className="px-0 pb-0">
            <SkillRadar metrics={latest.metrics} />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <CardHeader title="Strengths" className="px-0 pt-0" />
          <CardContent className="space-y-2 px-0 pb-0">
            {latest.strengths.map((s) => (
              <div key={s} className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/50 px-4 py-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white"><Check className="h-3.5 w-3.5" /></span>
                <span className="text-sm font-medium text-zinc-800">{s}</span>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card className="p-6">
          <CardHeader title="Improvement areas" className="px-0 pt-0" />
          <CardContent className="space-y-2 px-0 pb-0">
            {latest.improvements.map((s) => (
              <div key={s} className="flex items-center gap-3 rounded-xl border border-amber-100 bg-amber-50/50 px-4 py-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white"><AlertTriangle className="h-3.5 w-3.5" /></span>
                <span className="text-sm font-medium text-zinc-800">{s}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6 flex items-start gap-4 bg-indigo-50/60 p-5">
        <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" aria-hidden />
        <div>
          <p className="text-sm font-semibold text-indigo-900">AI Insight</p>
          <p className="mt-1 text-sm leading-relaxed text-zinc-700">{latest.insight}</p>
        </div>
      </Card>
    </div>
  );
}
