"use client";

import Link from "next/link";
import { ArrowRight, Activity, BarChart3, Sparkles, FileText } from "lucide-react";
import { Button, Card, CardHeader, CardContent, Badge, MetricBar, Progress, EmptyState, buttonVariants } from "@/components/ui";
import { ScoreRing } from "@/components/score-ring";
import { TrendChart } from "@/components/charts";
import { getSession, getAthlete, listAssessments } from "@/lib/data/store";
import { greeting, formatDate, cn } from "@/lib/utils";

export default function DashboardPage() {
  const session = getSession();
  const athlete = session?.role === "ATHLETE" ? getAthlete(session.userId) : undefined;
  const assessments = athlete ? listAssessments(athlete.id) : [];
  const latest = assessments[0];

  if (!athlete) {
    return (
      <EmptyState
        title="No athlete profile found"
        description="Please sign in with the demo athlete account."
        action={<Link href="/login" className={buttonVariants({ variant: "primary" })}>Go to login</Link>}
      />
    );
  }

  if (!latest) {
    return (
      <div>
        <h1 className="mb-6 text-xl font-semibold">{greeting()}, {athlete.name.split(" ")[0]} 👋</h1>
        <EmptyState
          icon={<Activity className="h-8 w-8" />}
          title="No assessments yet"
          description="Record your first performance video to generate your talent score."
          action={<Link href="/assessment" className={buttonVariants({ variant: "primary" })}>Start Your First Assessment</Link>}
        />
      </div>
    );
  }

  const metricRows = [
    { key: "Speed", value: latest.metrics.speed },
    { key: "Agility", value: latest.metrics.agility },
    { key: "Balance", value: latest.metrics.balance },
    { key: "Technique", value: latest.metrics.technique },
    { key: "Consistency", value: latest.metrics.consistency }
  ];

  return (
    <div>
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">
          {greeting()}, {athlete.name.split(" ")[0]} 👋
        </h1>
        <p className="text-sm text-zinc-500">Here's your latest performance snapshot.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Talent score */}
        <Card className="flex flex-col items-center justify-center p-6">
          <ScoreRing value={latest.overallScore} label="Talent Score" sub={`${latest.testType} · ${formatDate(latest.createdAt)}`} />
          <div className="mt-4 flex items-center gap-2">
            <Badge tone="green">{latest.engine === "demo (seeded)" ? "Verified" : "New"}</Badge>
            <Badge tone="neutral">{latest.testType}</Badge>
          </div>
          <Link href="/assessment" className={cn(buttonVariants({ variant: "primary" }), "mt-5 w-full")}>
            New Assessment <ArrowRight className="h-4 w-4" />
          </Link>
        </Card>

        {/* Metric cards */}
        <Card className="p-6 lg:col-span-2">
          <CardHeader title="Key performance metrics" subtitle="From your latest assessment" className="px-0 pt-0" />
          <CardContent className="px-0 pb-0">
            <div className="grid gap-5 sm:grid-cols-2">
              {metricRows.map((m) => (
                <MetricBar key={m.key} label={m.key} value={m.value} />
              ))}
              <div className="sm:col-span-2">
                <MetricBar label="Reaction" value={latest.metrics.reaction} hint="Drives 10% of your talent score" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <CardHeader title="Performance over time" subtitle="Overall score across assessments" className="px-0 pt-0" />
          <CardContent className="px-0 pb-0">
            <TrendChart data={assessments.slice().reverse().map((a, i) => ({ label: `A${i + 1}`, score: a.overallScore }))} />
          </CardContent>
        </Card>

        <Card className="p-5">
          <CardHeader title="Quick actions" className="px-0 pt-0" />
          <CardContent className="space-y-2 px-0 pb-0">
            <Link href="/assessment" className={cn(buttonVariants({ variant: "outline" }), "w-full justify-start")}>
              <Activity className="h-4 w-4 text-indigo-600" /> New assessment
            </Link>
            <Link href="/performance" className={cn(buttonVariants({ variant: "outline" }), "w-full justify-start")}>
              <BarChart3 className="h-4 w-4 text-indigo-600" /> Performance analytics
            </Link>
            <Link href="/recommendations" className={cn(buttonVariants({ variant: "outline" }), "w-full justify-start")}>
              <Sparkles className="h-4 w-4 text-indigo-600" /> AI recommendations
            </Link>
            <Link href={`/report/${latest.id}`} className={cn(buttonVariants({ variant: "outline" }), "w-full justify-start")}>
              <FileText className="h-4 w-4 text-indigo-600" /> Latest report
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recent assessments */}
      <Card className="mt-6 p-5">
        <CardHeader title="Recent assessments" className="px-0 pt-0" />
        <div className="mt-4 space-y-3">
          {assessments.slice(0, 4).map((a) => (
            <div key={a.id} className="flex items-center justify-between rounded-xl border border-zinc-100 px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-xs font-semibold text-indigo-700">{a.testType.slice(0, 3)}</span>
                <div>
                  <p className="text-sm font-medium text-zinc-900">{a.testType.charAt(0) + a.testType.slice(1).toLowerCase()} assessment</p>
                  <p className="text-xs text-zinc-400">{formatDate(a.createdAt)} · {a.engine}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-zinc-900">{a.overallScore}</span>
                <Progress value={a.overallScore} className="hidden w-20 sm:block" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
