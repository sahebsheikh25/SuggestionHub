"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, FileText, Flame, Sparkles } from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export interface VerifiedTopicAnalysis {
  /** Must be backed by documented syllabus/topic analysis — never fabricated */
  percentLabel: string;
  headline: string;
  supportingHeadline: string;
  description: string;
  sourceNote: string;
}

/**
 * Animated neon-orange & gold promotional banner highlighting exam-focused preparation.
 * STRICT ACCURACY RULE: Displays a percentage ring / "70–80% TOPIC COVERAGE" ONLY when
 * backed by an explicit `verifiedAnalysis` prop. Without documented analysis, it
 * automatically falls back to "EXAM-FOCUSED PREPARATION" with zero invented claims.
 */
export function ExamPrepBanner({
  verifiedAnalysis = null,
  compact = false,
}: {
  verifiedAnalysis?: VerifiedTopicAnalysis | null;
  compact?: boolean;
}) {
  const prefersReduced = usePrefersReducedMotion();
  const hasVerifiedData = Boolean(verifiedAnalysis);

  const headline = hasVerifiedData
    ? verifiedAnalysis!.headline
    : "EXAM-FOCUSED PREPARATION";
  const supporting = hasVerifiedData
    ? verifiedAnalysis!.supportingHeadline
    : "Focus on important topics, subject-wise suggestions and structured revision.";
  const description = hasVerifiedData ? verifiedAnalysis!.description : null;

  return (
    <section
      aria-label="Exam preparation highlight"
      className={
        compact
          ? "relative"
          : "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      }
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className={`relative overflow-hidden rounded-3xl border border-[#FF8A24]/45 bg-gradient-to-br from-[#16100a]/95 via-[#090D18]/95 to-[#0b1328]/95 shadow-[0_0_34px_rgba(255,138,36,0.18)] backdrop-blur-xl ${
          compact ? "p-5 sm:p-6" : "p-6 sm:p-9 lg:p-10"
        }`}
      >
        {/* Subtle ambient orange / gold glow pools */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-20 h-60 w-60 rounded-full bg-[#FF8A24]/20 blur-[95px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-16 h-60 w-60 rounded-full bg-[#FFC15A]/15 blur-[95px]"
        />

        {/* Gentle moving light streak */}
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            animate={{ x: ["-120%", "260%"] }}
            transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-y-0 left-0 w-44 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFC15A]/10 to-transparent"
          />
        )}

        <div className="relative grid items-center gap-6 lg:grid-cols-12">
          {/* Text & CTAs */}
          <div className={compact ? "space-y-3 lg:col-span-9" : "space-y-4 lg:col-span-8"}>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FF8A24]/50 bg-[#FF8A24]/15 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFAA45]">
              <Flame className="h-3.5 w-3.5 shrink-0" />
              {hasVerifiedData ? "Documented Topic Analysis" : "Focused Revision"}
            </span>

            <h2
              className={`font-display font-black uppercase leading-tight tracking-wide ${
                compact
                  ? "text-[clamp(1.2rem,1.02rem+0.7vw,1.65rem)]"
                  : "text-[clamp(1.45rem,1.15rem+1.35vw,2.45rem)]"
              }`}
            >
              <span className="bg-[linear-gradient(90deg,#FF8A24,#FFC15A,#20D9FF,#FF8A24)] bg-[length:220%_100%] bg-clip-text text-transparent animate-border-flow">
                {headline}
              </span>
            </h2>

            <p className="font-sans text-[clamp(1rem,0.95rem+0.25vw,1.18rem)] font-semibold leading-snug text-[#F5F7FF]">
              {hasVerifiedData ? supporting : "Complete Subject Preparation + FREE Micro Revision Notes — Just ₹29!"}
            </p>

            {description ? (
              <p className="max-w-2xl text-sm leading-relaxed text-[#B8C3D9]">
                {description}
              </p>
            ) : (
              <p className="max-w-2xl text-sm leading-relaxed text-[#B8C3D9]">
                Approx. 30 Pages of Suggestions with Answers + FREE Micro Notes (4–5 pages) • Complete Semester Bundle — Now Just ₹149!
              </p>
            )}

            {hasVerifiedData && verifiedAnalysis?.sourceNote && (
              <p className="font-mono text-[11px] text-[#B8C3D9]">
                Source: {verifiedAnalysis.sourceNote}
              </p>
            )}

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
              <Link
                href="/domains"
                className="exam-btn-orange min-h-[46px] px-6 text-xs"
              >
                EXPLORE SUGGESTIONS <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/subjects"
                className="cyber-btn-secondary min-h-[46px] px-6 text-xs"
              >
                <BookOpen className="h-4 w-4" /> VIEW SUBJECTS
              </Link>
            </div>
          </div>

          {/* Right visual: Verified percentage ring ONLY if backed by real analysis, else floating documents */}
          <div
            className={
              compact
                ? "hidden lg:col-span-3 lg:flex lg:justify-end"
                : "flex items-center justify-center lg:col-span-4"
            }
          >
            {hasVerifiedData ? (
              <div className="relative flex h-36 w-36 items-center justify-center rounded-full border-4 border-[#FF8A24]/60 bg-[#090D18]/90 shadow-[0_0_28px_rgba(255,138,36,0.35)]">
                <span className="font-display text-xl font-black text-[#FFC15A]">
                  {verifiedAnalysis!.percentLabel}
                </span>
              </div>
            ) : (
              <div
                aria-hidden="true"
                className="relative flex h-36 w-full max-w-[260px] items-center justify-center"
                style={{ perspective: "650px" }}
              >
                <motion.div
                  animate={
                    prefersReduced
                      ? { x: -34, rotateZ: -10 }
                      : { x: -34, y: [0, -6, 0], rotateZ: -10, rotateY: 16 }
                  }
                  transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute flex h-24 w-20 flex-col justify-between rounded-xl border border-[#20D9FF]/45 bg-[#091529] p-2.5 shadow-xl"
                >
                  <FileText className="h-4 w-4 text-[#20D9FF]" />
                  <div className="space-y-1.5">
                    <span className="block h-1 w-12 rounded-full bg-[#20D9FF]/75" />
                    <span className="block h-1 w-9 rounded-full bg-white/30" />
                  </div>
                </motion.div>

                <motion.div
                  animate={
                    prefersReduced
                      ? { x: 34, rotateZ: 10 }
                      : { x: 34, y: [0, 6, 0], rotateZ: 10, rotateY: -16 }
                  }
                  transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute flex h-24 w-20 flex-col justify-between rounded-xl border border-[#9875FF]/50 bg-[#13102e] p-2.5 shadow-xl"
                >
                  <Sparkles className="h-4 w-4 text-[#c084fc]" />
                  <div className="space-y-1.5">
                    <span className="block h-1 w-11 rounded-full bg-[#9875FF]/75" />
                    <span className="block h-1 w-8 rounded-full bg-white/30" />
                  </div>
                </motion.div>

                <motion.div
                  animate={
                    prefersReduced ? undefined : { y: [0, -8, 0] }
                  }
                  transition={{ duration: 3.0, repeat: Infinity, ease: "easeInOut" }}
                  className="relative z-10 flex h-28 w-24 flex-col justify-between rounded-xl border border-[#FF8A24]/65 bg-[#090D18] p-3 shadow-[0_0_24px_rgba(255,138,36,0.32)]"
                >
                  <div className="flex items-center justify-between">
                    <Flame className="h-4 w-4 text-[#FF8A24]" />
                    <span className="font-mono text-[9px] font-bold text-[#FFC15A]">
                      NOTES
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <span className="block h-1.5 w-14 rounded-full bg-[#FF8A24]" />
                    <span className="block h-1 w-12 rounded-full bg-[#FFC15A]/70" />
                    <span className="block h-1 w-16 rounded-full bg-white/25" />
                  </div>
                  <span className="font-mono text-[9px] font-bold text-[#20D9FF]">
                    ₹29 / ₹149
                  </span>
                </motion.div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
