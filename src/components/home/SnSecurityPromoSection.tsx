"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, BookOpenCheck, Cpu, ShieldCheck } from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const TELEGRAM_COMMUNITY_URL = "https://t.me/tmsnsecurity";
const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@tmsnsecurity";

const SKILL_HIGHLIGHTS = [
  { icon: BookOpenCheck, label: "Free Udemy Course Updates" },
  { icon: ShieldCheck, label: "Cybersecurity Resources" },
  { icon: Cpu, label: "Technology Content" },
] as const;

function TelegramBrandIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M21.944 4.302a1.25 1.25 0 0 0-1.318-.2L2.88 11.12a1.15 1.15 0 0 0 .063 2.164l4.53 1.49 1.74 5.39a1.05 1.05 0 0 0 1.727.434l2.58-2.46 4.74 3.49a1.22 1.22 0 0 0 1.91-.73l2.99-15.26a1.25 1.25 0 0 0-1.216-1.336Zm-3.68 3.63-8.68 7.82-.34 3.24-1.23-3.82 10.25-7.24Z" />
    </svg>
  );
}

function YouTubeBrandIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M23.498 6.186a2.99 2.99 0 0 0-2.104-2.118C19.538 3.57 12 3.57 12 3.57s-7.538 0-9.394.498A2.99 2.99 0 0 0 .502 6.186C0 8.055 0 12 0 12s0 3.945.502 5.814a2.99 2.99 0 0 0 2.104 2.118C4.462 20.43 12 20.43 12 20.43s7.538 0 9.394-.498a2.99 2.99 0 0 0 2.104-2.118C24 15.945 24 12 24 12s0-3.945-.502-5.814ZM9.6 15.568V8.432L15.818 12 9.6 15.568Z" />
    </svg>
  );
}

export function SnSecurityPromoSection() {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <section
      id="sn-security-community"
      aria-labelledby="sn-security-promo-heading"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 sm:px-6 lg:px-8"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0.92, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative overflow-hidden rounded-3xl border border-cyan-neon/35 bg-gradient-to-br from-[#071226] via-[#060c1a] to-[#03050a] p-5 shadow-[0_0_40px_rgba(32,217,255,0.12)] sm:p-8 lg:p-11"
      >
        {/* Subtle top accent bar */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#20D9FF] to-blue-500/80 opacity-90"
        />

        {/* Ambient radial glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#20D9FF]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-blue-600/15 blur-3xl"
        />

        {/* Subtle geometric grid overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #20D9FF 1px, transparent 1px), linear-gradient(to bottom, #20D9FF 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative grid min-w-0 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: SN Security branding & value proposition */}
          <div className="min-w-0 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#20D9FF]/45 bg-[#20D9FF]/10 px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#20D9FF] sm:text-[11px]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                SN SECURITY
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-steel-300 sm:text-[11px] sm:tracking-[0.2em]">
                SECURE • LEARN • BUILD • GROW
              </span>
            </div>

            <h2
              id="sn-security-promo-heading"
              className="type-h2 mt-5 break-words font-display font-bold tracking-wide text-[#F5F7FF]"
            >
              Upgrade Your Skills with{" "}
              <span className="bg-gradient-to-r from-[#20D9FF] via-[#60a5fa] to-[#a78bfa] bg-clip-text text-transparent">
                SN Security
              </span>
            </h2>

            <p className="type-lead mt-4 max-w-2xl break-words text-[#C4CEE0]">
              Get access to free Udemy course updates, cybersecurity learning
              resources, and technology-related content. Join our growing learning
              community and keep upgrading your skills.
            </p>

            <ul className="mt-6 flex flex-wrap gap-2.5" aria-label="Community highlights">
              {SKILL_HIGHLIGHTS.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-3 py-2 font-mono text-[11px] text-steel-200 backdrop-blur-sm sm:text-xs"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[#20D9FF]" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Prominent Telegram CTA + Secondary YouTube CTA */}
          <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
            {/* Primary: Telegram Community */}
            <div className="group relative overflow-hidden rounded-2xl border border-[#20D9FF]/55 bg-gradient-to-br from-[#0b2540]/90 via-[#08172b]/95 to-[#050b18]/95 p-4 shadow-[0_0_28px_rgba(32,217,255,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#20D9FF] hover:shadow-[0_0_36px_rgba(32,217,255,0.3)] sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#20D9FF]/45 bg-[#20D9FF]/15 text-[#20D9FF] shadow-[0_0_16px_rgba(32,217,255,0.25)] transition-transform duration-300 group-hover:scale-105">
                    <TelegramBrandIcon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <span className="inline-block rounded-full border border-[#20D9FF]/40 bg-[#20D9FF]/12 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#7dd3fc]">
                      Featured Community
                    </span>
                    <p className="mt-1 break-words text-xs font-medium text-steel-200 sm:text-[13px]">
                      Discover free Udemy course updates.
                    </p>
                  </div>
                </div>
              </div>

              <a
                href={TELEGRAM_COMMUNITY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-[48px] w-full touch-manipulation items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#20D9FF] via-[#38bdf8] to-[#3b82f6] px-5 py-3 font-display text-xs font-bold uppercase tracking-[0.1em] text-[#03050a] shadow-[0_0_20px_rgba(32,217,255,0.3)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_0_28px_rgba(32,217,255,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#20D9FF] active:scale-[0.98]"
              >
                <TelegramBrandIcon className="h-4 w-4 shrink-0" />
                <span>Join Telegram Community</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>

            {/* Secondary: YouTube Channel */}
            <div className="group rounded-2xl border border-white/15 bg-[#080e1d]/80 p-4 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-rose-400/45 hover:shadow-[0_0_24px_rgba(244,63,94,0.14)] sm:p-5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-500/35 bg-rose-500/12 text-rose-400 transition-transform duration-300 group-hover:scale-105">
                  <YouTubeBrandIcon className="h-5 w-5" />
                </span>
                <p className="min-w-0 break-words text-xs font-medium text-steel-200 sm:text-[13px]">
                  Explore cybersecurity and technology content.
                </p>
              </div>

              <a
                href={YOUTUBE_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3.5 inline-flex min-h-[44px] w-full touch-manipulation items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.04] px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F7FF] transition-all duration-200 hover:border-rose-400/60 hover:bg-rose-500/12 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 active:scale-[0.98]"
              >
                <YouTubeBrandIcon className="h-4 w-4 shrink-0 text-rose-400" />
                <span>Subscribe on YouTube</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-steel-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-rose-300" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
