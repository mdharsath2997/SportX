import type { Metrics, MetricKey } from "@/lib/types";

/** Transparent, deterministic talent formula (spec §16). Acceleration is measured & displayed but not weighted. */
export const SCORE_WEIGHTS: Record<MetricKey, number> = {
  speed: 0.2, acceleration: 0, agility: 0.2, balance: 0.15,
  technique: 0.2, consistency: 0.15, reaction: 0.1
};

export const SCORE_FORMULA =
  "Speed × 20% + Agility × 20% + Balance × 15% + Technique × 20% + Consistency × 15% + Reaction × 10%";

export function computeOverallScore(metrics: Metrics): number {
  const total = (Object.keys(SCORE_WEIGHTS) as MetricKey[]).reduce(
    (sum, k) => sum + (metrics[k] ?? 0) * SCORE_WEIGHTS[k],
    0
  );
  return Math.round(total);
}
