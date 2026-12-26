import { useId } from "react";
import { cn } from "@/lib/utils";
import { BRAND } from "@/config/site";

export type BrandLogoVariant = "full" | "icon" | "mono" | "light";

export function BrandLogoMark({
  variant = "full",
  className,
}: {
  variant?: "full" | "mono" | "light";
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const isMono = variant === "mono";
  const isLight = variant === "light";

  const portalGradId = `sh-portal-${uid}`;
  const leftGradId = `sh-left-${uid}`;
  const rightGradId = `sh-right-${uid}`;
  const sparkGradId = `sh-spark-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={cn("h-7 w-7", className)}
      aria-hidden="true"
    >
      {!isMono && (
        <defs>
          <linearGradient
            id={portalGradId}
            x1="16"
            y1="10"
            x2="48"
            y2="42"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={isLight ? "#EA580C" : "#FF8A24"} />
            <stop offset="52%" stopColor={isLight ? "#0284C7" : "#20D9FF"} />
            <stop offset="100%" stopColor={isLight ? "#6D28D9" : "#9875FF"} />
          </linearGradient>
          <linearGradient
            id={leftGradId}
            x1="8"
            y1="28"
            x2="31"
            y2="50"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={isLight ? "#0284C7" : "#20D9FF"} />
            <stop offset="100%" stopColor={isLight ? "#6D28D9" : "#9875FF"} />
          </linearGradient>
          <linearGradient
            id={rightGradId}
            x1="33"
            y1="28"
            x2="56"
            y2="50"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={isLight ? "#F59E0B" : "#FFC15A"} />
            <stop offset="100%" stopColor={isLight ? "#EA580C" : "#FF8A24"} />
          </linearGradient>
          <linearGradient
            id={sparkGradId}
            x1="32"
            y1="16"
            x2="32"
            y2="34"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={isLight ? "#EA580C" : "#FFC15A"} />
            <stop offset="100%" stopColor={isLight ? "#0284C7" : "#20D9FF"} />
          </linearGradient>
        </defs>
      )}

      {/* Knowledge portal arch */}
      <path
        d="M16 31C16 20.5066 23.1634 12 32 12C40.8366 12 48 20.5066 48 31"
        stroke={isMono ? "currentColor" : `url(#${portalGradId})`}
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Radiant center knowledge node */}
      <path
        d="M32 16L35 22.5L41.5 25.5L35 28.5L32 35L29 28.5L22.5 25.5L29 22.5L32 16Z"
        fill={isMono ? "currentColor" : `url(#${sparkGradId})`}
      />

      {/* Futuristic open book wings */}
      <path
        d="M8 31.5C8 29.567 9.567 28 11.5 28C19.2 28 26.2 31.2 30.8 36.8V51.2C26.2 46.4 19.2 43.8 11.2 43.8C9.43269 43.8 8 42.3673 8 40.6V31.5Z"
        fill={isMono ? "currentColor" : `url(#${leftGradId})`}
      />
      <path
        d="M56 31.5C56 29.567 54.433 28 52.5 28C44.8 28 37.8 31.2 33.2 36.8V51.2C37.8 46.4 44.8 43.8 52.8 43.8C54.5673 43.8 56 42.3673 56 40.6V31.5Z"
        fill={isMono ? "currentColor" : `url(#${rightGradId})`}
        fillOpacity={isMono ? 0.72 : 1}
      />

      {/* Precision book cradle */}
      <path
        d="M13 49C20.5 49 27 51.1 32 55C37 51.1 43.5 49 51 49"
        stroke={
          isMono
            ? "currentColor"
            : isLight
              ? "#0F172A"
              : "#F5F7FF"
        }
        strokeOpacity="0.72"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BrandLogo({
  compact = false,
  variant = "full",
  className,
}: {
  compact?: boolean;
  variant?: BrandLogoVariant;
  className?: string;
}) {
  const isMono = variant === "mono";
  const isLight = variant === "light";
  const iconOnly = variant === "icon";

  return (
    <div className={cn("flex min-w-0 items-center gap-2 min-[360px]:gap-2.5 sm:gap-3", className)}>
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center min-[360px]:h-10 min-[360px]:w-10">
        {!isMono && !isLight && (
          <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#FF8A24]/30 via-[#20D9FF]/25 to-[#9875FF]/35 blur-[5px]" />
        )}
        <div
          className={cn(
            "relative flex h-9 w-9 items-center justify-center rounded-xl border min-[360px]:h-10 min-[360px]:w-10",
            isMono
              ? "border-current/40 bg-transparent text-white"
              : isLight
                ? "border-slate-300 bg-white shadow-sm"
                : "border-[#20D9FF]/45 bg-[#090D18]/95 shadow-[inset_0_0_12px_rgba(32,217,255,0.12)]"
          )}
        >
          <BrandLogoMark
            variant={isMono ? "mono" : isLight ? "light" : "full"}
            className="h-6 w-6 min-[360px]:h-7 min-[360px]:w-7"
          />
        </div>
      </div>

      {!iconOnly && (
        <div className="min-w-0 leading-none">
          <span
            className={cn(
              "block truncate font-display text-[13px] font-extrabold tracking-[0.015em] min-[360px]:text-[15px] min-[360px]:tracking-[0.04em] sm:text-lg",
              isLight ? "text-slate-900" : "text-[#F5F7FF]"
            )}
          >
            {isMono ? (
              BRAND.name
            ) : (
              <>
                Suggestion
                <span
                  className={cn(
                    "bg-clip-text text-transparent",
                    isLight
                      ? "bg-gradient-to-r from-[#EA580C] via-[#0284C7] to-[#6D28D9]"
                      : "bg-gradient-to-r from-[#FF8A24] via-[#FFC15A] to-[#20D9FF]"
                  )}
                >
                  Hub
                </span>
              </>
            )}
          </span>
          {!compact && (
            <span
              className={cn(
                "mt-1 block truncate font-mono text-[8.5px] uppercase tracking-[0.08em] min-[360px]:text-[9.5px] min-[360px]:tracking-[0.16em] sm:text-[10.5px]",
                isMono
                  ? "text-white/80"
                  : isLight
                    ? "text-sky-700"
                    : "text-[#20D9FF]"
              )}
            >
              {BRAND.signature}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
