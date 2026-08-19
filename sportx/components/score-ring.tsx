"use client";

import { useEffect, useState } from "react";
import { useCountUp } from "@/lib/utils";

export function ScoreRing({ value, size = 150, stroke = 10, label = "Talent Score", sub }: {
  value: number; size?: number; stroke?: number; label?: string; sub?: string;
}) {
  const [offset, setOffset] = useState(0);
  const animated = useCountUp(value, 1100, 200);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  useEffect(() => {
    const t = setTimeout(() => setOffset(c - (c * value) / 100), 150);
    return () => clearTimeout(t);
  }, [value, c]);

  return (
    <div className="relative inline-flex flex-col items-center" role="img" aria-label={`${label} ${value}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} stroke="#e4e4e7" strokeWidth={stroke} fill="none" />
          <circle
            cx={size / 2} cy={size / 2} r={r}
            stroke="#4f46e5" strokeWidth={stroke} fill="none" strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 1.1s cubic-bezier(.22,1,.36,1)" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold tracking-tight text-zinc-900">{animated}</span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">/ 100</span>
        </div>
      </div>
      <span className="mt-2 text-xs font-semibold text-zinc-600">{label}</span>
      {sub && <span className="text-[11px] text-zinc-400">{sub}</span>}
    </div>
  );
}
