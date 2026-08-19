"use client";

import Link from "next/link";
import { Zap, ArrowLeftRight, MoveVertical, PersonStanding, Lock, ArrowRight } from "lucide-react";
import { Card, Badge, PageHeader } from "@/components/ui";
import { buttonVariants } from "@/components/ui";
import { cn } from "@/lib/utils";

const assessments = [
  {
    type: "SPRINT", title: "Sprint Assessment", icon: Zap, available: true,
    desc: "Accelerate through a short sprint while we analyze your movement.",
    measures: ["Acceleration", "Speed index", "Stride consistency"]
  },
  {
    type: "AGILITY", title: "Agility Assessment", icon: ArrowLeftRight, available: true,
    desc: "Complete a direction-change course to measure reactive movement.",
    measures: ["Direction change", "Balance", "Movement efficiency"]
  },
  {
    type: "JUMP", title: "Jump Assessment", icon: MoveVertical, available: false,
    desc: "Vertical and broad jump mechanics for power athletes.",
    measures: ["Jump performance", "Landing stability", "Body control"]
  },
  {
    type: "SQUAT", title: "Squat / Movement Form", icon: PersonStanding, available: false,
    desc: "Lower-body movement quality and joint alignment.",
    measures: ["Knee angle", "Hip angle", "Balance", "Technique"]
  }
];

export default function AssessmentPage() {
  return (
    <div>
      <PageHeader
        title="Choose an assessment"
        subtitle="Select a movement test. Sprint and Agility are fully available in this prototype."
      />
      <div className="grid gap-5 sm:grid-cols-2">
        {assessments.map((a) => (
          <Card key={a.type} className={cn("relative flex flex-col p-6 transition-shadow hover:shadow-pop", !a.available && "opacity-70")}>
            {!a.available && (
              <Badge tone="neutral" className="absolute right-4 top-4"><Lock className="h-3 w-3" /> Coming Soon</Badge>
            )}
            {a.available && (
              <Badge tone="green" className="absolute right-4 top-4">Available</Badge>
            )}
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <a.icon className="h-5 w-5" aria-hidden />
            </span>
            <h2 className="mt-4 text-base font-semibold text-zinc-900">{a.title}</h2>
            <p className="mt-1 text-sm text-zinc-500">{a.desc}</p>
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Measures</p>
              <ul className="mt-2 space-y-1">
                {a.measures.map((m) => (
                  <li key={m} className="flex items-center gap-2 text-sm text-zinc-600">
                    <span className="h-1 w-1 rounded-full bg-indigo-500" /> {m}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-5 flex-1" />
            {a.available ? (
              <Link href={`/assessment/${a.type.toLowerCase()}`} className={cn(buttonVariants({ variant: "primary" }), "w-full")}>
                Start Assessment <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <button disabled className={cn(buttonVariants({ variant: "outline" }), "w-full cursor-not-allowed")}>
                <Lock className="h-4 w-4" /> Coming Soon
              </button>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
