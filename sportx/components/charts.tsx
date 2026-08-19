"use client";

import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend, BarChart, Bar, Cell, AreaChart, Area
} from "recharts";
import type { Metrics, MetricKey } from "@/lib/types";

const AXIS = { stroke: "#71717a", fontSize: 11, tickLine: false, axisLine: false } as const;

function ChartTip({ active, payload, label }: { active?: boolean; payload?: Array<{ value?: number | string; name?: string; color?: string }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs shadow-pop">
      {label && <p className="mb-1 font-medium text-zinc-500">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="flex items-center gap-2 text-zinc-700">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          {p.name}: <span className="font-semibold">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

export function TrendChart({ data }: { data: Array<{ label: string; score: number }> }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
        <CartesianGrid stroke="#f4f4f5" vertical={false} />
        <XAxis dataKey="label" {...AXIS} />
        <YAxis domain={[0, 100]} {...AXIS} />
        <Tooltip content={<ChartTip />} />
        <Line type="monotone" dataKey="score" name="Score" stroke="#4f46e5" strokeWidth={2.5} dot={{ r: 4, fill: "#4f46e5", strokeWidth: 2, stroke: "#fff" }} activeDot={{ r: 5 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

const RADAR_METRICS: Array<{ key: MetricKey; label: string }> = [
  { key: "speed", label: "Speed" }, { key: "agility", label: "Agility" },
  { key: "balance", label: "Balance" }, { key: "technique", label: "Technique" },
  { key: "reaction", label: "Reaction" }, { key: "consistency", label: "Consistency" }
];

export function SkillRadar({ metrics }: { metrics: Metrics }) {
  const data = RADAR_METRICS.map((m) => ({ skill: m.label, value: metrics[m.key] }));
  return (
    <ResponsiveContainer width="100%" height={280}>
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid stroke="#e4e4e7" />
        <PolarAngleAxis dataKey="skill" tick={{ fill: "#52525b", fontSize: 11 }} />
        <Radar dataKey="value" name="Score" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.18} strokeWidth={2} />
        <Tooltip content={<ChartTip />} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

export function CompareRadar({ data }: { data: Array<{ skill: string; a: number; b: number }> }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart data={data} outerRadius="70%">
        <PolarGrid stroke="#e4e4e7" />
        <PolarAngleAxis dataKey="skill" tick={{ fill: "#52525b", fontSize: 11 }} />
        <Radar dataKey="a" name="Athlete A" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.12} strokeWidth={2} />
        <Radar dataKey="b" name="Athlete B" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.12} strokeWidth={2} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Tooltip content={<ChartTip />} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

export function DistributionBars({ data, color = "#4f46e5" }: { data: Array<{ label: string; count: number }>; color?: string }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
        <CartesianGrid stroke="#f4f4f5" vertical={false} />
        <XAxis dataKey="label" {...AXIS} />
        <YAxis allowDecimals={false} {...AXIS} />
        <Tooltip content={<ChartTip />} cursor={{ fill: "rgba(79,70,229,.05)" }} />
        <Bar dataKey="count" name="Assessments" radius={[6, 6, 0, 0]}>
          {data.map((d, i) => (
            <Cell key={i} fill={color} fillOpacity={0.55 + (i / data.length) * 0.45} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function AreaTrend({ data }: { data: Array<{ label: string; count: number }> }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="areaIndigo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#4f46e5" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#f4f4f5" vertical={false} />
        <XAxis dataKey="label" {...AXIS} />
        <YAxis allowDecimals={false} {...AXIS} />
        <Tooltip content={<ChartTip />} />
        <Area type="monotone" dataKey="count" name="Assessments" stroke="#4f46e5" strokeWidth={2.5} fill="url(#areaIndigo)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
