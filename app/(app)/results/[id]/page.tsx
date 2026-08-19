"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowRight, FileText, Share2, Sparkles, AlertTriangle, Check, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Card, CardHeader, CardContent, MetricBar, Progress, EmptyState, buttonVariants } from "@/components/ui";
import { ScoreRing } from "@/components/score-ring";
import { getAssessment } from "@/lib/data/store";
import { formatDate, cn } from "@/lib/utils";

export default function ResultsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const assessment = getAssessment(params.id);

  if (!assessment) {
    return (
      <EmptyState
        icon={<AlertTriangle className="h-8 w-8" />}
        title="Assessment not found"
        description="This assessment may have been cleared from demo storage. Run a new assessment to see results."
        action={<Link href="/assessment" className={buttonVariants({ variant: "primary" })}>Start an assessment</Link>}
      />
    );
  }

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: "SPORTX Assessment Report", text: `My talent score is ${assessment.overallScore}!`, url }); } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Badge tone="green" className="mb-2"><Check className="h-3 w-3" /> Analysis Complete</Badge>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">Assessment Complete</h1>
          <p className="mt-1 text-sm text-zinc-500">{assessment.testType} · {formatDate(assessment.createdAt)} · {assessment.engine}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Score */}
        <Card className="flex flex-col items-center justify-center p-8">
          <ScoreRing value={assessment.overallScore} size={170} stroke={12} label="Overall Talent Score" sub={`${assessment.metrics.speed} speed · ${assessment.metrics.agility} agility`} />
          <div className="mt-5 grid w-full grid-cols-2 gap-2">
            <Link href={`/report/${assessment.id}`} className={cn(buttonVariants({ variant: "dark" }), "w-full")}>
              <FileText className="h-4 w-4" /> Full Report
            </Link>
            <Button variant="outline" onClick={share}>
              {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Share2 className="h-4 w-4" />}
              {copied ? "Copied" : "Share"}
            </Button>
          </div>
        </Card>

        {/* Metrics */}
        <Card className="p-6 lg:col-span-2">
          <CardHeader title="Performance metrics" subtitle="Movement indices computed from your video" className="px-0 pt-0" />
          <CardContent className="grid gap-5 px-0 pb-0 sm:grid-cols-2">
            <MetricBar label="Speed" value={assessment.metrics.speed} />
            <MetricBar label="Acceleration" value={assessment.metrics.acceleration} />
            <MetricBar label="Agility" value={assessment.metrics.agility} />
            <MetricBar label="Balance" value={assessment.metrics.balance} />
            <MetricBar label="Technique" value={assessment.metrics.technique} />
            <MetricBar label="Consistency" value={assessment.metrics.consistency} />
            <div className="sm:col-span-2">
              <MetricBar label="Reaction" value={assessment.metrics.reaction} hint="Part of the talent formula (10%)" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Recommendations */}
        <Card className="p-6">
          <CardHeader title="Recommended sports" subtitle="AI-assisted suitability — not a guaranteed career prediction" className="px-0 pt-0" />
          <CardContent className="space-y-5 px-0 pb-0">
            {assessment.recommendations.map((r, i) => (
              <div key={r.sport} className="print-break">
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-zinc-800">{medals[i]} {r.sport}</span>
                  <span className="font-semibold text-zinc-900">{r.confidence}%</span>
                </div>
                <Progress value={r.confidence} />
                <p className="mt-1 text-xs text-zinc-400">{r.explanation}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Explainable AI */}
        <Card className="p-6">
          <CardHeader title="Why did you receive this score?" subtitle="Generated from your actual movement metrics" className="px-0 pt-0" />
          <CardContent className="px-0 pb-0">
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-emerald-600">Strengths</p>
                <ul className="space-y-1.5">
                  {assessment.strengths.map((s) => (
                    <li key={s} className="flex items-center gap-2 text-sm text-zinc-700">
                      <span className="flex h-4.5 w-4.5 h-[18px] w-[18px] items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><Check className="h-3 w-3" /></span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-600">Improvement areas</p>
                <ul className="space-y-1.5">
                  {assessment.improvements.map((s) => (
                    <li key={s} className="flex items-center gap-2 text-sm text-zinc-700">
                      <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-amber-50 text-amber-600"><AlertTriangle className="h-3 w-3" /></span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-indigo-50/70 p-4">
                <p className="flex items-center gap-2 text-xs font-semibold text-indigo-700"><Sparkles className="h-3.5 w-3.5" /> AI Insight</p>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-700">{assessment.insight}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Next step */}
      <Card className="mt-6 flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-zinc-900">Next recommended assessment</p>
          <p className="mt-0.5 text-sm text-zinc-500">
            {assessment.nextAssessment === "SPRINT" ? "Sprint Assessment" : "Agility Assessment"} — complete it to build your performance trend.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push(`/assessment/${assessment.nextAssessment.toLowerCase()}`)}>
            <RotateCcw className="h-4 w-4" /> Run next
          </Button>
          <Link href="/performance" className={cn(buttonVariants({ variant: "primary" }))}>
            View analytics <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Card>
    </div>
  );
}
