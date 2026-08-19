import type { Athlete, Assessment, Metrics, TestType } from "@/lib/types";
import { computeOverallScore } from "@/lib/ai/scoring";
import { recommendSports } from "@/lib/ai/recommend";
import { buildInsights } from "@/lib/ai/insights";

interface SeedSpec {
  athlete: Athlete;
  assessments: Array<{
    testType: TestType; date: string;
    metrics: Metrics;
    strengths?: string[]; improvements?: string[]; insight?: string;
  }>;
}

const specs: SeedSpec[] = [
  {
    athlete: {
      id: "a1", userId: "u-athlete", name: "Arun Kumar", age: 17, gender: "M",
      heightCm: 183, weightKg: 72, location: "Chennai", experience: "3 years",
      primarySport: "Sprint", trend: "+8%", highPotential: true
    },
    assessments: [
      { testType: "SPRINT", date: "2025-01-12T09:00:00Z", metrics: { speed: 78, acceleration: 74, agility: 70, balance: 76, technique: 71, consistency: 73, reaction: 68 } },
      { testType: "SPRINT", date: "2025-02-02T09:00:00Z", metrics: { speed: 80, acceleration: 77, agility: 75, balance: 78, technique: 75, consistency: 76, reaction: 72 } },
      { testType: "SPRINT", date: "2025-02-23T09:00:00Z", metrics: { speed: 86, acceleration: 83, agility: 80, balance: 80, technique: 79, consistency: 82, reaction: 77 } },
      {
        testType: "SPRINT", date: "2025-03-16T09:00:00Z",
        metrics: { speed: 91, acceleration: 87, agility: 87, balance: 84, technique: 82, consistency: 88, reaction: 82 },
        strengths: ["Excellent acceleration", "Strong balance", "Good movement consistency"],
        improvements: ["Reaction time", "Direction changes"],
        insight: "Your movement profile shows strong acceleration and balance. Improving reaction speed could further strengthen your performance profile."
      }
    ]
  },
  {
    athlete: {
      id: "a2", userId: "u2", name: "Rahul Sharma", age: 18, gender: "M",
      heightCm: 175, weightKg: 68, location: "Madurai", experience: "2 years",
      primarySport: "Football", trend: "+5%", highPotential: true
    },
    assessments: [
      { testType: "AGILITY", date: "2025-01-20T09:00:00Z", metrics: { speed: 72, acceleration: 70, agility: 82, balance: 78, technique: 76, consistency: 74, reaction: 79 } },
      { testType: "AGILITY", date: "2025-02-14T09:00:00Z", metrics: { speed: 75, acceleration: 73, agility: 88, balance: 80, technique: 82, consistency: 80, reaction: 83 } },
      { testType: "AGILITY", date: "2025-03-10T09:00:00Z", metrics: { speed: 78, acceleration: 76, agility: 92, balance: 81, technique: 88, consistency: 85, reaction: 84 } }
    ]
  },
  {
    athlete: {
      id: "a3", userId: "u3", name: "Karthik R", age: 16, gender: "M",
      heightCm: 170, weightKg: 60, location: "Coimbatore", experience: "1 year",
      primarySport: "Sprint", trend: "+12%", highPotential: true
    },
    assessments: [
      { testType: "SPRINT", date: "2025-01-28T09:00:00Z", metrics: { speed: 74, acceleration: 72, agility: 66, balance: 71, technique: 68, consistency: 70, reaction: 64 } },
      { testType: "SPRINT", date: "2025-03-02T09:00:00Z", metrics: { speed: 82, acceleration: 79, agility: 74, balance: 75, technique: 73, consistency: 76, reaction: 70 } }
    ]
  },
  {
    athlete: {
      id: "a4", userId: "u4", name: "Sneha Iyer", age: 17, gender: "F",
      heightCm: 162, weightKg: 55, location: "Bengaluru", experience: "4 years",
      primarySport: "Badminton", trend: "+6%", highPotential: true
    },
    assessments: [
      { testType: "AGILITY", date: "2025-02-08T09:00:00Z", metrics: { speed: 68, acceleration: 66, agility: 86, balance: 79, technique: 84, consistency: 78, reaction: 88 } },
      { testType: "AGILITY", date: "2025-03-18T09:00:00Z", metrics: { speed: 71, acceleration: 69, agility: 90, balance: 82, technique: 87, consistency: 81, reaction: 91 } }
    ]
  },
  {
    athlete: {
      id: "a5", userId: "u5", name: "Priya Nair", age: 18, gender: "F",
      heightCm: 165, weightKg: 58, location: "Hyderabad", experience: "2 years",
      primarySport: "Football", trend: "+3%", highPotential: false
    },
    assessments: [
      { testType: "AGILITY", date: "2025-02-01T09:00:00Z", metrics: { speed: 70, acceleration: 68, agility: 78, balance: 75, technique: 79, consistency: 77, reaction: 72 } },
      { testType: "SPRINT", date: "2025-03-05T09:00:00Z", metrics: { speed: 76, acceleration: 74, agility: 80, balance: 76, technique: 81, consistency: 78, reaction: 74 } }
    ]
  },
  {
    athlete: {
      id: "a6", userId: "u6", name: "Vikram Singh", age: 19, gender: "M",
      heightCm: 178, weightKg: 74, location: "Pune", experience: "5 years",
      primarySport: "Cricket", trend: "+2%", highPotential: false
    },
    assessments: [
      { testType: "SQUAT", date: "2025-01-15T09:00:00Z", metrics: { speed: 62, acceleration: 60, agility: 64, balance: 77, technique: 86, consistency: 80, reaction: 82 } },
      { testType: "SPRINT", date: "2025-03-12T09:00:00Z", metrics: { speed: 73, acceleration: 70, agility: 72, balance: 80, technique: 85, consistency: 82, reaction: 81 } }
    ]
  },
  {
    athlete: {
      id: "a7", userId: "u7", name: "Ananya Pillai", age: 16, gender: "F",
      heightCm: 160, weightKg: 52, location: "Kochi", experience: "2 years",
      primarySport: "Badminton", trend: "+9%", highPotential: true
    },
    assessments: [
      { testType: "AGILITY", date: "2025-02-20T09:00:00Z", metrics: { speed: 66, acceleration: 65, agility: 84, balance: 78, technique: 80, consistency: 76, reaction: 85 } }
    ]
  },
  {
    athlete: {
      id: "a8", userId: "u8", name: "Rohan Mehta", age: 18, gender: "M",
      heightCm: 180, weightKg: 70, location: "Delhi", experience: "3 years",
      primarySport: "Football", trend: "+1%", highPotential: false
    },
    assessments: [
      { testType: "SPRINT", date: "2025-01-25T09:00:00Z", metrics: { speed: 71, acceleration: 69, agility: 74, balance: 73, technique: 72, consistency: 71, reaction: 69 } },
      { testType: "AGILITY", date: "2025-02-28T09:00:00Z", metrics: { speed: 73, acceleration: 71, agility: 82, balance: 77, technique: 78, consistency: 76, reaction: 75 } },
      { testType: "AGILITY", date: "2025-03-22T09:00:00Z", metrics: { speed: 74, acceleration: 72, agility: 85, balance: 79, technique: 80, consistency: 78, reaction: 77 } }
    ]
  }
];

export const DEMO_USERS = {
  ATHLETE: { id: "u-athlete", name: "Arun Kumar", email: "demo-athlete@sportx.demo", role: "ATHLETE" as const },
  COACH: { id: "u-coach", name: "Coach Meera", email: "demo-coach@sportx.demo", role: "COACH" as const },
  ADMIN: { id: "u-admin", name: "Admin", email: "demo-admin@sportx.demo", role: "ADMIN" as const }
};

let built: Assessment[] | null = null;

function buildAssessment(a: Athlete, spec: SeedSpec["assessments"][number], index: number): Assessment {
  const computed = buildInsights(spec.metrics);
  return {
    id: `seed_${a.id}_${index}`,
    athleteId: a.id,
    testType: spec.testType,
    videoName: `${spec.testType.toLowerCase()}-sample.mp4`,
    videoUrl: "",
    durationSec: 12,
    overallScore: computeOverallScore(spec.metrics),
    metrics: spec.metrics,
    recommendations: recommendSports(spec.metrics),
    strengths: spec.strengths ?? computed.strengths,
    improvements: spec.improvements ?? computed.improvements,
    insight: spec.insight ?? computed.insight,
    nextAssessment: spec.testType === "SPRINT" ? "AGILITY" : "SPRINT",
    engine: "demo (seeded)",
    status: "COMPLETED",
    createdAt: spec.date
  };
}

/** Deterministic seed — never random, stable across refreshes. */
export function getSeedAssessments(): Assessment[] {
  if (built) return built;
  const list: Assessment[] = [];
  for (const s of specs) {
    s.assessments.forEach((a, i) => list.push(buildAssessment(s.athlete, a, i)));
  }
  built = list;
  return list;
}

export function getSeedAthletes(): Athlete[] { return specs.map((s) => s.athlete); }

export const PLATFORM_STATS = {
  totalAthletes: 1248,
  totalAssessments: 3642,
  highPotential: 186,
  activeThisWeek: 92
};
