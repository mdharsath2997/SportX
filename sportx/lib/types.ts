export type Role = "ATHLETE" | "COACH" | "ADMIN";
export type TestType = "SPRINT" | "AGILITY" | "JUMP" | "SQUAT";
export type MetricKey =
  | "speed" | "acceleration" | "agility" | "balance"
  | "technique" | "consistency" | "reaction";
export type Metrics = Record<MetricKey, number>; // 0–100

export interface User { id: string; name: string; email: string; role: Role; createdAt: string; }

export interface Athlete {
  id: string; userId: string; name: string; age: number;
  gender: "M" | "F"; heightCm: number; weightKg: number;
  location: string; experience: string; profileImage?: string;
  primarySport: string; trend?: string; highPotential?: boolean;
}

export interface SportRecommendation { sport: string; confidence: number; explanation: string; }

export interface Assessment {
  id: string; athleteId: string; testType: TestType;
  videoName: string; videoUrl: string; durationSec: number;
  overallScore: number; metrics: Metrics;
  recommendations: SportRecommendation[];
  strengths: string[]; improvements: string[]; insight: string;
  nextAssessment: TestType; engine: string;
  status: "COMPLETED"; createdAt: string;
}

export interface Session { role: Role; userId: string; name: string; email: string; }

export interface AssessmentInput {
  athleteId: string;
  testType: TestType;
  video: { name: string; size: number; duration: number };
  poseDetected?: boolean;
  landmarks?: number[][][]; // future CV pipeline: frames of 33 [x,y] landmarks
}

export interface AssessmentResult {
  metrics: Metrics;
  overallScore: number;
  recommendations: SportRecommendation[];
  strengths: string[];
  improvements: string[];
  insight: string;
  nextAssessment: TestType;
  engine: string;
}
