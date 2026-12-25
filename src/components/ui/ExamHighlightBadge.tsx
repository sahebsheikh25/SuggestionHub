import { Flame, Sparkles, Target } from "lucide-react";
import { cn } from "@/lib/utils";

export type ExamHighlightLabel =
  | "HIGH PRIORITY"
  | "IMPORTANT FOR EXAM"
  | "FREQUENTLY ASKED"
  | "PREVIOUS YEAR QUESTION"
  | "MUST PREPARE"
  | "IMPORTANT TOPIC"
  | "QUICK REVISION"
  | "EXAM-FOCUSED PREPARATION";

/**
 * Reusable accessible orange exam-highlight badge.
 * Never fabricates topic-coverage percentages: the optional `verifiedCoverage`
 * prop should only be passed when backed by documented analysis.
 */
export function ExamHighlightBadge({
  label = "EXAM-FOCUSED PREPARATION",
  tone = "orange",
  className,
}: {
  label?: ExamHighlightLabel;
  tone?: "orange" | "cyan" | "violet";
  className?: string;
}) {
  const Icon =
    tone === "cyan" ? Sparkles : tone === "violet" ? Target : Flame;

  const toneClasses =
    tone === "cyan"
      ? "border-[#20D9FF]/45 bg-[#20D9FF]/10 text-[#20D9FF]"
      : tone === "violet"
        ? "border-[#9875FF]/45 bg-[#9875FF]/15 text-[#c8b5ff]"
        : "border-[#FF8A24]/50 bg-[#FF8A24]/15 text-[#FFAA45]";

  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-bold uppercase leading-tight tracking-[0.11em] break-words",
        toneClasses,
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{label}</span>
    </span>
  );
}
