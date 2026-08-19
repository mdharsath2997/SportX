import type { Metrics, MetricKey } from "@/lib/types";
import { clamp } from "@/lib/utils";

const LABELS: Record<MetricKey, string> = {
  speed: "movement speed", acceleration: "acceleration", agility: "agility",
  balance: "balance", technique: "technique", consistency: "movement consistency",
  reaction: "reaction"
};

interface SportProfile { sport: string; weights: Partial<Record<MetricKey, number>>; skills: MetricKey[]; }

/** Rule-based sport suitability. ML-ready: replace with a trained model later — same output contract. */
const PROFILES: SportProfile[] = [
  { sport: "Sprinting", weights: { speed: 0.35, acceleration: 0.3, technique: 0.15, consistency: 0.2 }, skills: ["speed", "acceleration"] },
  { sport: "Football", weights: { agility: 0.3, consistency: 0.2, technique: 0.15, speed: 0.15, balance: 0.2 }, skills: ["agility", "consistency"] },
  { sport: "Badminton", weights: { agility: 0.3, reaction: 0.25, technique: 0.2, balance: 0.15, consistency: 0.1 }, skills: ["agility", "reaction"] },
  { sport: "Basketball", weights: { speed: 0.2, agility: 0.25, balance: 0.2, technique: 0.15, reaction: 0.2 }, skills: ["speed", "agility"] },
  { sport: "Cricket", weights: { technique: 0.3, balance: 0.2, reaction: 0.25, consistency: 0.25 }, skills: ["technique", "reaction"] },
  { sport: "Kabaddi", weights: { agility: 0.3, balance: 0.25, reaction: 0.15, technique: 0.3 }, skills: ["agility", "balance"] }
];

export function recommendSports(metrics: Metrics) {
  return PROFILES.map((p) => {
    const score = (Object.keys(p.weights) as MetricKey[]).reduce(
      (sum, k) => sum + (metrics[k] ?? 0) * (p.weights[k] ?? 0),
      0
    );
    const explanation = `High ${p.skills.map((s) => LABELS[s]).join(" and ")} profile.`;
    return { sport: p.sport, confidence: clamp(Math.round(score), 0, 100), explanation };
  })
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 3);
}
