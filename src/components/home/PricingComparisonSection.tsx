"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Gift,
  IndianRupee,
  Info,
  Package,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { PRICING } from "@/config/site";
import { formatINR } from "@/lib/pricing";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

function CuttingChaiIllustration({ reduced }: { reduced: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-[#FF8A24]/40 bg-gradient-to-br from-[#1b120b] via-[#0b1224] to-[#081529] shadow-[0_0_26px_rgba(255,138,36,0.18)]"
    >
      {/* Floating subtle rupee accent */}
      <motion.span
        animate={reduced ? undefined : { y: [0, -4, 0], opacity: [0.65, 1, 0.65] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full border border-[#20D9FF]/50 bg-[#20D9FF]/15 text-[#20D9FF]"
      >
        <IndianRupee className="h-3 w-3" />
      </motion.span>

      <svg
        viewBox="0 0 80 80"
        className="h-16 w-16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Animated gentle steam wisps */}
        <motion.path
          d="M30 22 C28 16, 33 13, 30 7"
          stroke="#FFC15A"
          strokeWidth="2.4"
          strokeLinecap="round"
          animate={reduced ? undefined : { opacity: [0.35, 0.9, 0.35], y: [2, -2, 2] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.path
          d="M40 20 C42 14, 37 11, 40 5"
          stroke="#20D9FF"
          strokeWidth="2.4"
          strokeLinecap="round"
          animate={reduced ? undefined : { opacity: [0.4, 0.95, 0.4], y: [2, -3, 2] }}
          transition={{ duration: 2.8, delay: 0.4, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.path
          d="M50 22 C48 16, 53 13, 50 8"
          stroke="#FF8A24"
          strokeWidth="2.4"
          strokeLinecap="round"
          animate={reduced ? undefined : { opacity: [0.3, 0.85, 0.3], y: [2, -2, 2] }}
          transition={{ duration: 2.6, delay: 0.8, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Cutting chai glass / kulhad silhouette */}
        <path
          d="M23 30 H57 L52 62 C51.6 64.5 49.5 66 47 66 H33 C30.5 66 28.4 64.5 28 62 L23 30 Z"
          fill="#0F172A"
          stroke="#20D9FF"
          strokeWidth="2.2"
        />
        {/* Warm chai fill */}
        <path
          d="M26 39 H54 L50.4 61.2 C50.2 62.6 49 63.6 47.5 63.6 H32.5 C31 63.6 29.8 62.6 29.6 61.2 L26 39 Z"
          fill="url(#chaiGrad)"
        />
        {/* Subtle glass highlight & rim */}
        <ellipse cx="40" cy="30" rx="17" ry="3.2" fill="#0B132B" stroke="#FFC15A" strokeWidth="1.8" />
        <path d="M31 44 L33 58" stroke="#FFF7ED" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
        {/* Saucer line */}
        <path d="M18 70 H62" stroke="#20D9FF" strokeOpacity="0.7" strokeWidth="2.2" strokeLinecap="round" />
        <defs>
          <linearGradient id="chaiGrad" x1="40" y1="39" x2="40" y2="64" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFAA45" />
            <stop offset="1" stopColor="#B45309" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

const CHAI_EXAMPLES = [
  "Local tapri chai",
  "College canteen chai",
  "Regular tea stall chai",
] as const;

const NEUTRAL_HABIT_EXAMPLES = [
  "Gold Flake",
  "Classic",
  "Four Square",
  "Wills Navy Cut",
] as const;

export function PricingComparisonSection() {
  const prefersReduced = usePrefersReducedMotion();

  const indRef =
    PRICING.INDIVIDUAL_REFERENCE_PRICE &&
    PRICING.INDIVIDUAL_REFERENCE_PRICE > PRICING.INDIVIDUAL_SUBJECT_PRICE
      ? PRICING.INDIVIDUAL_REFERENCE_PRICE
      : null;

  const pkgRef =
    PRICING.PACKAGE_REFERENCE_PRICE &&
    PRICING.PACKAGE_REFERENCE_PRICE > PRICING.COMPLETE_PACKAGE_PRICE
      ? PRICING.PACKAGE_REFERENCE_PRICE
      : null;

  const pkgSavingsVsRef = pkgRef ? pkgRef - PRICING.COMPLETE_PACKAGE_PRICE : null;

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-comparison-heading"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 sm:px-6 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-3xl border border-[#20D9FF]/30 bg-gradient-to-br from-[#070f26] via-[#090D18] to-[#110c24] p-5 shadow-glass sm:p-9 lg:p-11">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#FF8A24] via-[#20D9FF] to-[#9875FF]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-[#FF8A24]/15 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 bottom-10 h-64 w-64 rounded-full bg-[#20D9FF]/15 blur-[110px]"
        />

        <div className="relative space-y-8">
          {/* Main Campaign Header */}
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FF8A24]/45 bg-[#FF8A24]/15 px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFAA45]">
              <TrendingUp className="h-3.5 w-3.5" /> Daily Spending vs Smart Exam Preparation
            </span>
            <h2
              id="pricing-comparison-heading"
              className="type-h2 mt-4 font-display font-extrabold leading-tight tracking-wide text-[#F5F7FF]"
            >
              Chhota Sa Kharcha.{" "}
              <span className="bg-gradient-to-r from-[#FF8A24] via-[#FFC15A] to-[#20D9FF] bg-clip-text text-transparent">
                Smart Preparation Ka Fayda.
              </span>
            </h2>
            <p className="type-lead mt-3 text-[#C4CEE0]">
              Chai ke budget mein apni exam preparation ko smarter banao. Complete
              Suggestions + FREE Micro Notes, starting at{" "}
              <strong className="text-[#FFAA45]">
                {formatINR(PRICING.INDIVIDUAL_SUBJECT_PRICE)}
              </strong>
              .
            </p>
          </div>

          {/* Everyday Spending Comparison Strip (Chai illustration + neutral text-only comparison) */}
          <motion.div
            initial={prefersReduced ? false : { y: 12 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.35 }}
            className="grid gap-4 lg:grid-cols-12"
          >
            {/* Chai Budget Card */}
            <div className="flex flex-col gap-4 rounded-2xl border border-[#FF8A24]/35 bg-[#0b1020]/90 p-5 sm:flex-row sm:items-center lg:col-span-7">
              <CuttingChaiIllustration reduced={prefersReduced} />
              <div className="min-w-0 space-y-2">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFAA45]">
                  Ek Chai Ke Budget Mein, Smart Revision!
                </p>
                <p className="text-sm leading-relaxed text-[#F5F7FF]">
                  <strong>{formatINR(PRICING.INDIVIDUAL_SUBJECT_PRICE)}</strong> mein{" "}
                  <span className="text-[#FFAA45]">Complete Subject Suggestion</span> +{" "}
                  <span className="font-semibold text-emerald-300">
                    FREE Micro Revision Notes
                  </span>
                  .
                </p>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {CHAI_EXAMPLES.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-[#FF8A24]/30 bg-[#FF8A24]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#ffe4c4]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Neutral Text-Only Price Perspective (NO tobacco imagery, logos, or invented prices) */}
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#20D9FF]/30 bg-[#071428]/85 p-5 lg:col-span-5">
              <div className="space-y-1.5">
                <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#20D9FF]">
                  <IndianRupee className="h-3.5 w-3.5" /> Everyday Budget Perspective
                </p>
                <p className="text-sm font-medium leading-relaxed text-[#E2E8F0]">
                  &ldquo;Ek cigarette par kharch hone wale paise ke aas-paas, apni exam
                  preparation ko invest karo!&rdquo;
                </p>
              </div>
              <div className="space-y-1.5 border-t border-white/10 pt-2.5">
                <p className="text-[11px] leading-snug text-[#94A3B8]">
                  Neutral price-comparison references (no prices listed; local rates
                  vary):{" "}
                  <span className="font-medium text-[#C4CEE0]">
                    {NEUTRAL_HABIT_EXAMPLES.join(" • ")}
                  </span>
                </p>
                <p className="text-[10px] text-[#7a8aa8]">
                  We do not promote or encourage smoking — just highlighting smarter
                  student spending.
                </p>
              </div>
            </div>
          </motion.div>

          {/* 2 Prominent Offer Cards */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* OFFER 1: Individual Subject Offer — ₹29 (+ FREE Micro) */}
            <motion.div
              initial={prefersReduced ? false : { y: 12 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.35 }}
              className="relative flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#FF8A24]/75 bg-gradient-to-br from-[#19120c]/95 via-[#0b1020]/95 to-[#090D18]/95 p-6 shadow-[0_0_34px_rgba(255,138,36,0.22)] transition-transform duration-300 hover:-translate-y-0.5 sm:p-7"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF8A24]/55 bg-[#FF8A24]/20 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FFAA45]">
                    <Sparkles className="h-3.5 w-3.5" /> Individual Subject Offer
                  </span>
                  <motion.span
                    animate={prefersReduced ? undefined : { scale: [1, 1.05, 1] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                    className="inline-flex items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3 py-1 font-mono text-[10px] font-bold uppercase text-emerald-300"
                  >
                    <Gift className="h-3 w-3" /> FREE Micro Included
                  </motion.span>
                </div>

                <h3 className="mt-4 font-display text-xl font-bold uppercase text-white">
                  Complete Subject Suggestion with Answers
                </h3>

                <div className="mt-3 flex flex-wrap items-baseline gap-3">
                  <span className="font-mono text-4xl font-extrabold text-[#FFAA45]">
                    {formatINR(PRICING.INDIVIDUAL_SUBJECT_PRICE)}
                  </span>
                  {indRef && (
                    <span className="font-mono text-xl text-steel-400 line-through">
                      {formatINR(indRef)}
                    </span>
                  )}
                  <span className="font-mono text-xs uppercase text-[#94A3B8]">
                    / subject • 2 PDFs included
                  </span>
                </div>

                <div className="mt-4 rounded-xl border border-[#20D9FF]/35 bg-[#071428]/85 px-4 py-2.5 text-sm font-semibold text-[#7dd3fc]">
                  Approx. 30 Pages of Suggestions with Answers + FREE Micro Notes (4–5 pages)
                </div>

                <ul className="mt-5 space-y-2.5 text-sm text-[#F5F7FF]">
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#FFAA45]" />
                    <span>Complete Subject Suggestion PDF with answers</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                    <span>
                      <strong className="text-emerald-300">FREE Micro Suggestion:</strong>{" "}
                      separate 4–5 page condensed revision PDF
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#20D9FF]" />
                    <span>
                      Both separate PDFs delivered to your registered email after UPI
                      verification
                    </span>
                  </li>
                </ul>
              </div>

              <Link
                href="/subjects"
                className="exam-btn-orange mt-7 min-h-[48px] w-full text-xs"
              >
                Buy Now — {formatINR(PRICING.INDIVIDUAL_SUBJECT_PRICE)} (+ FREE Micro){" "}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>

            {/* OFFER 2: Complete Semester Bundle — ₹149 */}
            <motion.div
              initial={prefersReduced ? false : { y: 12 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.35, delay: 0.06 }}
              className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-violet-electric/55 bg-gradient-to-br from-[#120e29]/95 via-[#0b1020]/95 to-[#090D18]/95 p-6 shadow-[0_0_28px_rgba(139,92,246,0.18)] transition-transform duration-300 hover:-translate-y-0.5 sm:p-7"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-electric/50 bg-violet-electric/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-violet-neon">
                    <Package className="h-3.5 w-3.5" /> Complete Semester Bundle
                  </span>
                  {pkgSavingsVsRef ? (
                    <span className="rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3 py-1 font-mono text-[10px] font-bold uppercase text-emerald-300">
                      Save {formatINR(pkgSavingsVsRef)}
                    </span>
                  ) : (
                    <span className="rounded-full border border-[#20D9FF]/45 bg-[#20D9FF]/15 px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#20D9FF]">
                      Micro Notes Included
                    </span>
                  )}
                </div>

                <h3 className="mt-4 font-display text-xl font-bold uppercase text-white">
                  Complete Semester Preparation — Now Just{" "}
                  {formatINR(PRICING.COMPLETE_PACKAGE_PRICE)}!
                </h3>

                <div className="mt-3 flex flex-wrap items-baseline gap-3">
                  <span className="font-mono text-4xl font-extrabold text-violet-neon">
                    {formatINR(PRICING.COMPLETE_PACKAGE_PRICE)}
                  </span>
                  {pkgRef && (
                    <span className="font-mono text-xl text-steel-400 line-through">
                      {formatINR(pkgRef)}
                    </span>
                  )}
                  <span className="font-mono text-xs uppercase text-[#94A3B8]">
                    / semester • all subjects + Micro
                  </span>
                </div>

                <ul className="mt-5 space-y-2.5 text-sm text-[#F5F7FF]">
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-violet-neon" />
                    <span>Complete semester subject collection in one checkout</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#20D9FF]" />
                    <span>Subject-wise Complete Suggestion PDFs with answers</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                    <span>
                      Corresponding{" "}
                      <strong className="text-emerald-300">
                        FREE Micro Suggestion PDFs
                      </strong>{" "}
                      included for every subject
                    </span>
                  </li>
                </ul>

                <div className="mt-5 flex items-start gap-2 rounded-xl border border-sky-400/30 bg-sky-500/10 p-3 text-xs leading-relaxed text-sky-100">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                  <span>
                    Transparent pricing note: for a 4-subject semester, 4 ×{" "}
                    {formatINR(PRICING.INDIVIDUAL_SUBJECT_PRICE)} ={" "}
                    <strong>{formatINR(4 * PRICING.INDIVIDUAL_SUBJECT_PRICE)}</strong>{" "}
                    individually vs {formatINR(PRICING.COMPLETE_PACKAGE_PRICE)} flat bundle.
                  </span>
                </div>
              </div>

              <Link
                href="/semesters"
                className="cyber-btn-secondary mt-7 min-h-[48px] w-full text-xs"
              >
                Explore Semester Bundle — {formatINR(PRICING.COMPLETE_PACKAGE_PRICE)}{" "}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
