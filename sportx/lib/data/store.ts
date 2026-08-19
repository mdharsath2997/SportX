"use client";

import type { Athlete, Assessment, Session } from "@/lib/types";
import { getSeedAthletes, getSeedAssessments } from "@/lib/data/seed";

const K = {
  athletes: "sportx:athletes",
  assessments: "sportx:assessments",
  session: "sportx:session",
  compare: "sportx:compare"
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full/unavailable */ }
}

export function ensureSeed() {
  if (typeof window === "undefined") return;
  if (!window.localStorage.getItem(K.athletes)) {
    write(K.athletes, getSeedAthletes());
    write(K.assessments, getSeedAssessments());
  }
}

export function listAthletes(): Athlete[] { ensureSeed(); return read<Athlete[]>(K.athletes, []); }
export function getAthlete(id: string): Athlete | undefined { return listAthletes().find((a) => a.id === id); }
export function updateAthlete(id: string, patch: Partial<Athlete>) {
  const athletes = listAthletes();
  const next = athletes.map((a) => (a.id === id ? { ...a, ...patch } : a));
  write(K.athletes, next);
  return next.find((a) => a.id === id);
}

export function listAssessments(athleteId?: string): Assessment[] {
  ensureSeed();
  const all = read<Assessment[]>(K.assessments, []);
  return all.filter((a) => !athleteId || a.athleteId === athleteId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export function getAssessment(id: string): Assessment | undefined { return listAssessments().find((a) => a.id === id); }
export function saveAssessment(a: Assessment) { ensureSeed(); write(K.assessments, [a, ...listAssessments()]); }

export function getSession(): Session | null { return read<Session | null>(K.session, null); }
export function setSession(s: Session) { write(K.session, s); }
export function clearSession() { write(K.session, null); }

export function getCompareBasket(): string[] { return read<string[]>(K.compare, []); }
export function setCompareBasket(ids: string[]) { write(K.compare, ids.slice(0, 2)); }

export function latestScore(athleteId: string): number | null {
  const list = listAssessments(athleteId);
  return list.length ? list[0].overallScore : null;
}

export function bestScore(athleteId: string): number | null {
  const list = listAssessments(athleteId);
  return list.length ? Math.max(...list.map((a) => a.overallScore)) : null;
}
