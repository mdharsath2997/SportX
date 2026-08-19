"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Play, ScanLine, Activity, Target, Trophy, Users, Sparkles, Camera, LineChart as LineChartIcon, Medal } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button, buttonVariants, Card, Badge, Progress } from "@/components/ui";
import { ScoreRing } from "@/components/score-ring";
import { SkillRadar, TrendChart } from "@/components/charts";
import { cn } from "@/lib/utils";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const } }
};

/* ---- Hero pose-skeleton athlete (pure SVG, no stock image) ---- */
function AthleteVisual() {
  const joints: Array<[number, number]> = [
    [200, 42], [200, 64], [178, 72], [222, 72], [156, 102], [232, 98], [138, 134], [252, 84],
    [188, 152], [212, 152], [178, 214], [222, 202], [158, 272], [232, 262], [148, 282], [242, 254]
  ];
  const bones: Array<[number, number]> = [
    [0, 1], [1, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 7], [2, 8], [3, 9], [8, 9],
    [8, 10], [9, 11], [10, 12], [11, 13], [12, 14], [13, 15]
  ];
  return (
    <div className="relative mx-auto w-full max-w-[420px]">
      <div className="absolute inset-0 -z-10 rounded-full bg-gradient-to-br from-indigo-50 via-white to-indigo-50/40" aria-hidden />
      <svg viewBox="0 0 400 340" className="w-full" role="img" aria-label="Athlete pose-landmark visualization">
        {bones.map(([a, b], i) => (
          <motion.line
            key={i} x1={joints[a][0]} y1={joints[a][1]} x2={joints[b][0]} y2={joints[b][1]}
            stroke="#4f46e5" strokeWidth={3} strokeLinecap="round" opacity={0.45}
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay: 0.15 + i * 0.03 }}
          />
        ))}
        {joints.map(([x, y], i) => (
          <motion.circle
            key={i} cx={x} cy={y} r={i === 0 ? 7 : 5}
            fill="#4f46e5" stroke="#fff" strokeWidth={2}
            initial={{ scale: 0 }} animate={{ scale: [0, 1.15, 1] }} transition={{ duration: 0.4, delay: 0.2 + i * 0.04 }}
          />
        ))}
        {/* motion trail */}
        {[0, 1, 2, 3].map((i) => (
          <motion.circle
            key={`t${i}`} cx={300 - i * 18} cy={120 + i * 26} r={3 + i * 1.5} fill="#c7d2fe"
            initial={{ opacity: 0 }} animate={{ opacity: [0, 0.7, 0], y: [0, -18] }} transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.35 }}
          />
        ))}
      </svg>
      {/* floating score cards */}
      <motion.div className="absolute -left-2 top-8 sm:left-0" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9, duration: 0.6 }}>
        <Card className="p-3.5 shadow-pop">
          <div className="flex items-center gap-3">
            <ScoreRing value={86} size={64} stroke={6} label="" />
            <div>
              <p className="text-xs font-semibold text-zinc-900">Talent Score</p>
              <p className="text-[11px] text-zinc-400">Top 5% of cohort</p>
            </div>
          </div>
        </Card>
      </motion.div>
      <motion.div className="absolute -right-2 top-32 sm:right-0" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.1, duration: 0.6 }}>
        <Card className="p-3 shadow-pop">
          <p className="text-[11px] text-zinc-500">Speed</p>
          <p className="text-lg font-bold text-zinc-900">91 <span className="text-[11px] font-medium text-emerald-600">↑</span></p>
          <p className="text-[11px] text-zinc-500">Agility</p>
          <p className="text-lg font-bold text-zinc-900">87</p>
        </Card>
      </motion.div>
      <motion.div className="absolute -bottom-2 left-10" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3, duration: 0.6 }}>
        <Card className="flex items-center gap-2 p-3 shadow-pop">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><Sparkles className="h-3.5 w-3.5" /></span>
          <div>
            <p className="text-xs font-semibold text-zinc-900">AI Assessment Complete</p>
            <p className="text-[11px] text-zinc-400">Sprint · 12.4s · 6 metrics</p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

/* ---- Sections ---- */
const steps = [
  { icon: Camera, title: "Record", text: "Upload a full-body video from any smartphone camera. No sensors, no equipment." },
  { icon: ScanLine, title: "Analyze", text: "Computer vision extracts pose landmarks and movement metrics from your video." },
  { icon: LineChartIcon, title: "Understand", text: "Get a transparent talent score, skill breakdown, strengths and improvement areas." },
  { icon: Target, title: "Discover", text: "Receive AI-assisted sport recommendations matched to your movement profile." }
];

const impacts = [
  { value: "1,200+", label: "Athletes assessed" },
  { value: "12 min", label: "Average assessment time" },
  { value: "₹0", label: "Cost to an athlete" },
  { value: "3.4×", label: "Faster scouting discovery" }
];

export function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-600 md:flex" aria-label="Landing">
            <a href="#how" className="hover:text-zinc-900">How it works</a>
            <a href="#ai" className="hover:text-zinc-900">AI Assessment</a>
            <a href="#coaches" className="hover:text-zinc-900">For Coaches</a>
            <a href="#impact" className="hover:text-zinc-900">Impact</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>Log in</Link>
            <Link href="/login" className={buttonVariants({ variant: "primary", size: "sm" })}>Try Demo</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-indigo-50/70 blur-3xl" aria-hidden />
        <motion.div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:py-24 lg:grid-cols-2" initial="hidden" animate="show">
          <div>
            <motion.div variants={fadeUp}>
              <Badge tone="indigo" className="mb-4"><Sparkles className="h-3 w-3" /> Smart India Hackathon · SIH25073</Badge>
            </motion.div>
            <motion.h1 variants={fadeUp} className="text-4xl font-bold leading-[1.08] tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl">
              Discover Potential.
              <br />
              <span className="text-indigo-600">Develop Talent.</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg">
              AI-powered sports talent assessment that transforms a smartphone into an intelligent performance analysis platform.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/login" className={buttonVariants({ variant: "primary", size: "lg" })}>
                Start Assessment <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="#how" className={buttonVariants({ variant: "outline", size: "lg" })}>
                <Play className="h-4 w-4" /> Explore Platform
              </Link>
            </motion.div>
            <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-zinc-500">
              <span className="flex items-center gap-1.5"><Activity className="h-3.5 w-3.5 text-indigo-500" /> Browser-based pose AI</span>
              <span className="flex items-center gap-1.5"><Trophy className="h-3.5 w-3.5 text-indigo-500" /> No hardware needed</span>
              <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-indigo-500" /> Built for coaches & scouts</span>
            </motion.div>
          </div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.7 }}>
            <AthleteVisual />
          </motion.div>
        </motion.div>
      </section>

      {/* Problem */}
      <section className="border-t border-zinc-100 bg-zinc-50/60">
        <div className="mx-auto max-w-4xl px-5 py-16 text-center">
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">The problem</h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-zinc-600">
              Talent can exist anywhere, but access to structured assessment is not equally distributed.
              Millions of young athletes never get measured, coached, or scouted — simply because they were never discovered.
            </p>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl px-5 py-20">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">How SPORTX works</h2>
          <p className="mt-2 text-sm text-zinc-500">From raw video to a complete talent profile in minutes.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <motion.div key={s.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: i * 0.08 }}>
              <Card className="h-full p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><s.icon className="h-5 w-5" /></span>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-zinc-400">Step {i + 1}</p>
                <h3 className="mt-1 text-base font-semibold text-zinc-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-500">{s.text}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* AI Assessment */}
      <section id="ai" className="border-t border-zinc-100 bg-zinc-50/60">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">AI movement analysis, in the browser</h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-600">
              SPORTX runs pose estimation on-device, tracking 33 body landmarks across shoulders, elbows, wrists, hips, knees and ankles — then converts that motion into objective performance metrics.
            </p>
            <ul className="mt-6 space-y-3">
              {["Full-body pose landmarks with live skeleton overlay", "Movement Speed Index & Relative Acceleration", "Balance, technique and consistency scoring", "Transparent, explainable scoring methodology"].map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-sm text-zinc-700">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><span className="text-[11px]">✓</span></span>
                  {t}
                </li>
              ))}
            </ul>
            <Link href="/login" className={cn(buttonVariants({ variant: "dark", className: "mt-7" }))}>Try it yourself <ArrowRight className="h-4 w-4" /></Link>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <Card className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-900">Skill breakdown — Sprint assessment</h3>
                <Badge tone="green">Latest</Badge>
              </div>
              <SkillRadar metrics={{ speed: 91, acceleration: 87, agility: 87, balance: 84, technique: 82, consistency: 88, reaction: 82 }} />
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Analytics + Recommendations */}
      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <h2 className="text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">Performance analytics</h2>
            <p className="mt-1 text-sm text-zinc-500">Track progress across every assessment.</p>
            <Card className="mt-5 p-5">
              <TrendChart data={[{ label: "A1", score: 72 }, { label: "A2", score: 78 }, { label: "A3", score: 83 }, { label: "A4", score: 86 }]} />
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.1 }}>
            <h2 className="text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">Sport recommendations</h2>
            <p className="mt-1 text-sm text-zinc-500">AI-assisted suitability, from real movement metrics.</p>
            <Card className="mt-5 space-y-5 p-6">
              {[
                { sport: "Sprint", pct: 91, icon: "🥇" },
                { sport: "Football", pct: 84, icon: "🥈" },
                { sport: "Badminton", pct: 76, icon: "🥉" }
              ].map((r) => (
                <div key={r.sport}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-zinc-800">{r.icon} {r.sport}</span>
                    <span className="font-semibold text-zinc-900">{r.pct}%</span>
                  </div>
                  <Progress value={r.pct} />
                </div>
              ))}
              <p className="border-t border-zinc-100 pt-3 text-xs text-zinc-400">
                Recommendations are AI-assisted suggestions, not guaranteed career predictions.
              </p>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Coach discovery */}
      <section id="coaches" className="border-t border-zinc-100 bg-zinc-50/60">
        <div className="mx-auto max-w-7xl px-5 py-20">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">For coaches & scouts</h2>
            <p className="mt-2 text-sm text-zinc-500">Find, filter and compare emerging talent from a single dashboard.</p>
          </div>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50/70 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    <th className="px-5 py-3">Rank</th><th className="px-5 py-3">Athlete</th><th className="px-5 py-3">Age</th>
                    <th className="px-5 py-3">Location</th><th className="px-5 py-3">Best Sport</th><th className="px-5 py-3">Score</th><th className="px-5 py-3">Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["1", "Arun Kumar", "17", "Chennai", "Sprint", "86", "+8%", true],
                    ["2", "Rahul Sharma", "18", "Madurai", "Football", "84", "+5%", true],
                    ["3", "Karthik R", "16", "Coimbatore", "Sprint", "81", "+12%", true]
                  ].map((r) => (
                    <tr key={r[1] as string} className="border-b border-zinc-100 last:border-0">
                      <td className="px-5 py-3.5"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">{r[0]}</span></td>
                      <td className="px-5 py-3.5 font-medium text-zinc-900">{r[1]}</td>
                      <td className="px-5 py-3.5 text-zinc-600">{r[2]}</td>
                      <td className="px-5 py-3.5 text-zinc-600">{r[3]}</td>
                      <td className="px-5 py-3.5 text-zinc-600">{r[4]}</td>
                      <td className="px-5 py-3.5 font-semibold text-zinc-900">{r[5]}</td>
                      <td className="px-5 py-3.5"><Badge tone="green">{r[6]}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </section>

      {/* Impact */}
      <section id="impact" className="mx-auto max-w-7xl px-5 py-20">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">Impact</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-zinc-500">
            Democratizing assessment means no talent is missed because of geography, money, or connections.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {impacts.map((im, i) => (
            <motion.div key={im.label} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: i * 0.07 }}>
              <Card className="p-6 text-center">
                <p className="text-3xl font-bold tracking-tight text-indigo-600">{im.value}</p>
                <p className="mt-1.5 text-sm text-zinc-500">{im.label}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-zinc-100 bg-zinc-50/60">
        <div className="mx-auto max-w-3xl px-5 py-20 text-center">
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
              Talent shouldn't depend on <span className="text-indigo-600">who gets discovered.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-zinc-600">
              SPORTX brings accessible, AI-assisted sports assessment to athletes through a smartphone-first platform.
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <Link href="/login" className={buttonVariants({ variant: "primary", size: "lg" })}>
                Start Your Assessment <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-10 sm:flex-row">
          <div className="flex items-center gap-3">
            <Logo />
            <p className="text-sm text-zinc-500">Discover Potential. Develop Talent.</p>
          </div>
          <div className="flex items-center gap-5 text-sm text-zinc-500">
            <a href="#how" className="hover:text-zinc-900">Platform</a>
            <a href="#coaches" className="hover:text-zinc-900">For Coaches</a>
            <Link href="/login" className="hover:text-zinc-900">Demo</Link>
          </div>
          <p className="text-xs text-zinc-400">Built for Smart India Hackathon 2025 · SIH25073</p>
        </div>
      </footer>
    </div>
  );
}
