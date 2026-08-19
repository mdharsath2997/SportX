import type { Athlete, AssessmentInput, AssessmentResult, Metrics, MetricKey, TestType } from "@/lib/types";
import { clamp, hashString, mulberry32 } from "@/lib/utils";
import { computeOverallScore, SCORE_FORMULA, SCORE_WEIGHTS } from "@/lib/ai/scoring";
import { recommendSports } from "@/lib/ai/recommend";
import { buildInsights } from "@/lib/ai/insights";

export const METHODOLOGY = { weights: SCORE_WEIGHTS, formula: SCORE_FORMULA };

/** Contract shared by prototype and future production engines. Swap without touching the UI. */
export interface AssessmentEngine {
  name: string;
  run(input: AssessmentInput, athlete: Pick<Athlete, "id" | "age" | "gender">): AssessmentResult;
}

const BASE: Record<TestType, Metrics> = {
  SPRINT: { speed: 78, acceleration: 76, agility: 70, balance: 74, technique: 72, consistency: 75, reaction: 68 },
  AGILITY: { speed: 68, acceleration: 66, agility: 80, balance: 78, technique: 74, consistency: 74, reaction: 76 },
  JUMP: { speed: 70, acceleration: 74, agility: 72, balance: 82, technique: 78, consistency: 76, reaction: 70 },
  SQUAT: { speed: 62, acceleration: 60, agility: 66, balance: 80, technique: 82, consistency: 80, reaction: 72 }
};

function nextFor(t: TestType): TestType { return t === "SPRINT" ? "AGILITY" : "SPRINT"; }

/**
 * Prototype engine. Deterministic per video (seeded by file metadata), rule-based,
 * clearly labeled. Replaceable 1:1 by ComputerVisionAssessmentEngine.
 */
export class DemoAssessmentEngine implements AssessmentEngine {
  name = "demo";
  run(input: AssessmentInput, athlete: Pick<Athlete, "id" | "age" | "gender">): AssessmentResult {
    const seed = hashString(`${athlete.id}|${input.testType}|${input.video.name}|${input.video.size}`);
    const rand = mulberry32(seed);
    const base = BASE[input.testType];
    const ageBias = clamp((athlete.age - 17) * 0.6, -4, 4);
    const metrics = (Object.keys(base) as MetricKey[]).reduce((acc, k) => {
      const jitter = Math.round((rand() - 0.5) * 14); // -7..+7
      acc[k] = clamp(Math.round(base[k] + ageBias + jitter), 40, 98);
      return acc;
    }, {} as Metrics);

    const overallScore = computeOverallScore(metrics);
    const insights = buildInsights(metrics);
    return {
      metrics, overallScore,
      recommendations: recommendSports(metrics),
      strengths: insights.strengths, improvements: insights.improvements, insight: insights.insight,
      nextAssessment: nextFor(input.testType),
      engine: "demo (prototype assessment engine)"
    };
  }
}

/**
 * Production path. Consumes real pose-landmark frames from the browser
 * (MediaPipe) and computes movement indices. Not used in demo mode.
 */
export class ComputerVisionAssessmentEngine implements AssessmentEngine {
  name = "computer-vision";

  run(input: AssessmentInput, _athlete: Pick<Athlete, "id" | "age" | "gender">): AssessmentResult {
    const frames = input.landmarks;
    if (!frames || frames.length < 2) {
      throw new Error("ComputerVisionAssessmentEngine requires pose landmark frames (input.landmarks).");
    }
    // hip landmarks 23 & 24 (MediaPipe) → center-of-mass per frame
    const hipCenter = frames.map((f) => {
      const l = f[23] ?? [0, 0]; const r = f[24] ?? [0, 0];
      return [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2];
    });
    const speeds: number[] = [];
    for (let i = 1; i < hipCenter.length; i++) {
      const dx = hipCenter[i][0] - hipCenter[i - 1][0];
      const dy = hipCenter[i][1] - hipCenter[i - 1][1];
      speeds.push(Math.sqrt(dx * dx + dy * dy));
    }
    const meanSpeed = speeds.reduce((a, b) => a + b, 0) / Math.max(speeds.length, 1);
    const sway = Math.sqrt(
      hipCenter.reduce((a, p) => a + Math.pow(p[0] - 0.5, 2), 0) / hipCenter.length
    );

    const speedIdx = clamp(Math.round(meanSpeed * 9000), 35, 98);
    const acceleration = clamp(Math.round(speedIdx * 0.85 + 8), 35, 98);
    const balance = clamp(Math.round(100 - sway * 420), 35, 98);
    const technique = clamp(Math.round(balance * 0.8 + 16), 35, 98);
    const consistency = clamp(Math.round(100 - meanSpeed * 2600), 35, 98);
    const reaction = clamp(Math.round(input.video.duration * 14), 35, 98);

    const metrics: Metrics = { speed: speedIdx, acceleration, agility: Math.round((speedIdx + balance) / 2), balance, technique, consistency, reaction };
    const overallScore = computeOverallScore(metrics);
    const insights = buildInsights(metrics);
    return {
      metrics, overallScore,
      recommendations: recommendSports(metrics),
      strengths: insights.strengths, improvements: insights.improvements, insight: insights.insight,
      nextAssessment: nextFor(input.testType),
      engine: "computer-vision (pose landmark pipeline)"
    };
  }
}

export function getAssessmentEngine(): AssessmentEngine {
  return process.env.AI_ENGINE === "cv" ? new ComputerVisionAssessmentEngine() : new DemoAssessmentEngine();
}

export function runAnalysis(input: AssessmentInput, athlete: Pick<Athlete, "id" | "age" | "gender">): AssessmentResult {
  return getAssessmentEngine().run(input, athlete);
}
