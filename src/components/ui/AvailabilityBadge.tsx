import { cn } from "@/lib/utils";

function isPdfPendingLabel(label: string): boolean {
  return /pdfs?\s+pending/i.test(label.trim());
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
  const showGreen = available || isPdfPendingLabel(label);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider",
        showGreen
          ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-200"
          : "border-amber-400/40 bg-amber-500/15 text-amber-200",
        className
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 shrink-0 rounded-full",
          showGreen ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-amber-400"
        )}
      />
      {label}
    </span>
  );
}
