import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={cn("h-8 w-8", className)} aria-hidden>
      {/* athletic X mark */}
      <path d="M8 10 L20 22 L32 10" stroke="#4f46e5" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 30 L20 20 L30 30" stroke="#0a0a0b" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      {/* AI dot */}
      <circle cx="32" cy="10" r="3.4" fill="#4f46e5" />
    </svg>
  );
}

export function Logo({ dark = false, className }: { dark?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className={cn("text-lg font-bold tracking-tight", dark ? "text-white" : "text-zinc-900")}>
        SPORT<span className="text-indigo-600">X</span>
      </span>
    </span>
  );
}
