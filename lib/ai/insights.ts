import type { Metrics, MetricKey } from "@/lib/types";

const TIER_LABELS: Record<MetricKey, string> = {
  speed: "Sprint speed", acceleration: "Acceleration", agility: "Agility",
  balance: "Balance", technique: "Movement technique",
  consistency: "Movement consistency", reaction: "Reaction time"
};

const IMPROVE_PHRASES: Record<MetricKey, string> = {
  speed: "Top-end speed", acceleration: "First-step burst", agility: "Direction changes",
  balance: "Landing stability", technique: "Movement efficiency",
  consistency: "Pacing consistency", reaction: "Reaction time"
};

function tier(v: number): string | null {
  if (v >= 90) return "Excellent";
  if (v >= 82) return "Strong";
  if (v >= 75) return "Good";
  return null;
}

export function buildStrengths(metrics: Metrics): string[] {
  return (Object.keys(metrics) as MetricKey[])
    .filter((k) => metrics[k] >= 75)
    .sort((a, b) => metrics[b] - metrics[a])
    .slice(0, 3)
    .map((k) => `${tier(metrics[k]) ?? "Good"} ${TIER_LABELS[k].toLowerCase()}`)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1));
}

export function buildImprovements(metrics: Metrics): string[] {
  return (Object.keys(metrics) as MetricKey[])
    .filter((k) => metrics[k] < 85)
    .sort((a, b) => metrics[a] - metrics[b])
    .slice(0, 2)
    .map((k) => IMPROVE_PHRASES[k]);
}

export function buildInsight(metrics: Metrics): string {
  const entries = (Object.keys(metrics) as MetricKey[]).sort((a, b) => metrics[b] - metrics[a]);
  const [top1, top2] = entries;
  const low = entries[entries.length - 1];
  return `Your movement profile shows strong ${TIER_LABELS[top1].toLowerCase()} and ${TIER_LABELS[top2].toLowerCase()}. Improving ${IMPROVE_PHRASES[low].toLowerCase()} could further strengthen your performance profile.`;
}

export function buildInsights(metrics: Metrics) {
  return { strengths: buildStrengths(metrics), improvements: buildImprovements(metrics), insight: buildInsight(metrics) };
}
