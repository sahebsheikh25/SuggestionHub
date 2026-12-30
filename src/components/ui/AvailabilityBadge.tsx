import { cn } from "@/lib/utils";

function isPositiveGreenLabel(label: string): boolean {
  return /\b(order(?:s)?\s+open|pdf(?:s)?\s+available|available|published|ready\s+to\s+order|pdfs?\s+ready|ready|pdfs?\s+pending)\b/i.test(
    label.trim()
  );
}

function isErrorOrDisabledLabel(label: string): boolean {
  return /\b(disabled|unavailable|failed|rejected|error|blocked)\b/i.test(label.trim());
}

export function AvailabilityBadge({
  available,
  label,
  className,
}: {
  available: boolean;
  label: string;
  className?: string;
}) {
  const isError = isErrorOrDisabledLabel(label);
  const showGreen = !isError && (available || isPositiveGreenLabel(label));

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider",
        isError
          ? "border-rose-500/45 bg-rose-500/15 text-rose-200"
          : showGreen
            ? "border-[#16A34A]/75 bg-[#16A34A]/15 text-[#22C55E]"
            : "border-amber-400/40 bg-amber-500/15 text-amber-200",
        className
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 shrink-0 rounded-full",
          isError
            ? "bg-rose-400"
            : showGreen
              ? "bg-[#16A34A] shadow-[0_0_8px_#16A34A]"
              : "bg-amber-400"
        )}
      />
      {label}
    </span>
  );
}
