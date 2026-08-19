"use client";

import Link from "next/link";
import { Sparkles, Info, Activity } from "lucide-react";
import { Badge, Card, CardHeader, CardContent, Progress, EmptyState, buttonVariants } from "@/components/ui";
import { getSession, getAthlete, listAssessments } from "@/lib/data/store";
import { formatDate } from "@/lib/utils";
import { SCORE_FORMULA } from "@/lib/ai/scoring";

export default function RecommendationsPage() {
  const session = getSession();
  const athlete = session?.role === "ATHLETE" ? getAthlete(session.userId) : undefined;
  const assessments = athlete ? listAssessments(athlete.id) : [];
  const latest = assessments[0];
  const medals = ["🥇", "🥈", "🥉"];

  if (!latest) {
    return (
      <EmptyState
        icon={<Activity className="h-8 w-8" />}
        title="No recommendations yet"
        description="Complete an assessment and our AI-assisted engine will match sports to your movement profile."
        action={<Link href="/assessment" className={buttonVariants({ variant: "primary" })}>Start an assessment</Link>}
      />
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">AI recommendations</h1>
        <p className="mt-1 text-sm text-zinc-500">Based on your latest {latest.testType.toLowerCase()} assessment · {formatDate(latest.createdAt)}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <CardHeader title="Recommended sports" subtitle="AI-assisted suitability, ranked by movement profile match" className="px-0 pt-0" />
            <CardContent className="space-y-6 px-0 pb-0">
              {latest.recommendations.map((r, i) => (
                <div key={r.sport}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-base font-semibold text-zinc-900">{medals[i]} {r.sport}</span>
                    <span className="text-base font-bold text-zinc-900">{r.confidence}%</span>
                  </div>
                  <Progress value={r.confidence} barClassName={i === 0 ? "bg-indigo-600" : i === 1 ? "bg-indigo-500" : "bg-indigo-400"} />
                  <p className="mt-1.5 text-sm text-zinc-500">{r.explanation}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="p-6">
            <CardHeader title="Scoring methodology" subtitle="Transparent and deterministic — the formula behind your talent score" className="px-0 pt-0" />
            <CardContent className="px-0 pb-0">
              <p className="rounded-lg bg-zinc-50 p-3 font-mono text-xs text-zinc-600">{SCORE_FORMULA}</p>
              <ul className="mt-4 space-y-2 text-sm text-zinc-600">
                <li className="flex items-center gap-2"><Info className="h-4 w-4 text-indigo-500" /> Weights are defined centrally in the scoring engine.</li>
                <li className="flex items-center gap-2"><Info className="h-4 w-4 text-indigo-500" /> The same video metadata produces the same prototype score.</li>
                <li className="flex items-center gap-2"><Info className="h-4 w-4 text-indigo-500" /> Acceleration is measured and displayed but not part of the weighted formula.</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit p-6">
          <CardHeader title="How to read this" className="px-0 pt-0" />
          <CardContent className="space-y-3 px-0 pb-0 text-sm text-zinc-600">
            <div className="flex items-start gap-2"><Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" /><p>Higher confidence means a stronger match between your measured movement profile and the sport profile.</p></div>
            <div className="flex items-start gap-2"><Badge tone="indigo">Prototype</Badge><p className="flex-1">These are AI-assisted preliminary recommendations, not professional selection decisions.</p></div>
            <Link href="/performance" className={buttonVariants({ variant: "outline", size: "sm" })}>View performance</Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
