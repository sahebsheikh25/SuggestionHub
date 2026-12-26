"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Mail,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";
import { BRAND, SUPPORT_CONFIG } from "@/config/site";
import { BrandLogoMark } from "@/components/ui/BrandLogo";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const EXPLORE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/domains", label: "Departments (CSE / AI / CS)" },
  { href: "/semesters", label: "Semester Explorer (1–8)" },
  { href: "/subjects", label: "All Subjects & Packages" },
  { href: "/calendar", label: "Academic Calendar" },
  { href: "/domains/cse-cs/7", label: "CSE-CS — Semester 7" },
  { href: "/domains/cse-ai/7", label: "CSE-AI — Semester 7" },
];

const PLATFORM_LINKS = [
  { href: "/about", label: `About ${BRAND.name}` },
  { href: "/about/sn-security", label: `About ${BRAND.parentBrand}` },
  { href: "/contact", label: "Contact & Support" },
  { href: "/cart", label: "Shopping Cart" },
  { href: "/checkout", label: "Checkout" },
];

const POLICY_LINKS = [
  { href: "/policies/privacy", label: "Privacy Policy" },
  { href: "/policies/terms", label: "Terms & Conditions" },
  { href: "/policies/refund", label: "Refund Policy" },
];

function AnimatedNavColumn({
  title,
  accent,
  links,
  delay,
  reducedMotion,
}: {
  title: string;
  accent: string;
  links: Array<{ href: string; label: string }>;
  delay: number;
  reducedMotion: boolean;
}) {
  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.48, delay, ease: "easeOut" }}
    >
      <div className="mb-4 flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${accent}`} />
        <h3 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#F5F7FF]">
          {title}
        </h3>
      </div>

      <ul className="space-y-2.5 text-sm text-[#B8C3D9]">
        {links.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="group relative inline-flex items-center gap-1.5 py-0.5 text-[#B8C3D9] transition-colors duration-200 hover:text-[#F5F7FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20D9FF]/60"
            >
              <ArrowRight className="h-3.5 w-3.5 shrink-0 -translate-x-1 text-[#FF8A24] opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100" />
              <span className="relative">
                {item.label}
                <span
                  aria-hidden="true"
                  className="block h-px w-0 bg-gradient-to-r from-[#FF8A24] to-[#20D9FF] transition-all duration-300 group-hover:w-full"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

export function Footer() {
  const year = 2026;
  const prefersReduced = usePrefersReducedMotion();
  const letters = BRAND.name.split("");

  return (
    <footer className="mobile-nav-clearance relative mt-16 overflow-hidden border-t border-[#FF8A24]/25 bg-[#050914] lg:mt-24">
      {/* Subtle animated top gradient rail */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-[linear-gradient(90deg,transparent,#20D9FF,#FF8A24,#9875FF,transparent)] bg-[length:200%_100%] animate-border-flow"
      />

      {/* Restrained ambient lighting & subtle circuit dots (zero heavy WebGL) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-10 h-64 w-64 rounded-full bg-[#20D9FF]/10 blur-[110px]" />
        <div className="absolute -right-24 bottom-16 h-64 w-64 rounded-full bg-[#FF8A24]/10 blur-[110px]" />
        <div className="absolute left-1/2 top-1/2 h-52 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#9875FF]/10 blur-[110px]" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(rgba(32,217,255,0.45) 1px, transparent 1px)",
            backgroundSize: "34px 34px",
            maskImage:
              "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.08) 100%)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Main layout: Brand + Contact + 3 Nav Columns */}
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Animated Brand & Contact Block */}
          <div className="space-y-5 lg:col-span-5">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5 }}
              className="flex items-center gap-3.5"
            >
              {/* Lightweight CSS 3D rotating SuggestionHub portal emblem */}
              <div
                aria-hidden="true"
                className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#20D9FF]/45 bg-[#090D18]/90 shadow-[0_0_22px_rgba(32,217,255,0.22)]"
                style={{ perspective: "240px" }}
              >
                <motion.div
                  animate={
                    prefersReduced ? undefined : { rotateY: [0, 360] }
                  }
                  transition={{
                    duration: 9,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <BrandLogoMark className="h-8 w-8" />
                </motion.div>
              </div>

              <div className="min-w-0">
                {/* Mobile: smooth single-layer reveal (zero character overlap); Desktop: letter-by-letter */}
                <p
                  aria-label={BRAND.name}
                  className="font-display text-[clamp(1.15rem,5vw,1.5rem)] font-black leading-tight tracking-[0.03em] sm:tracking-[0.04em]"
                >
                  <motion.span
                    initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="inline-block bg-[linear-gradient(90deg,#FF8A24,#FFC15A,#20D9FF,#FF8A24)] bg-[length:220%_100%] bg-clip-text text-transparent animate-border-flow sm:hidden"
                  >
                    {BRAND.name}
                  </motion.span>
                  <span className="hidden bg-[linear-gradient(90deg,#FF8A24,#FFC15A,#20D9FF,#FF8A24)] bg-[length:220%_100%] bg-clip-text text-transparent animate-border-flow sm:inline-flex">
                    {letters.map((char, idx) => (
                      <motion.span
                        key={`${char}-${idx}`}
                        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.35,
                          delay: idx * 0.04,
                          ease: "easeOut",
                        }}
                      >
                        {char}
                      </motion.span>
                    ))}
                  </span>
                </p>
                <p className="mt-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#20D9FF] [text-shadow:0_0_12px_rgba(32,217,255,0.45)]">
                  {BRAND.signature}
                </p>
              </div>
            </motion.div>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.25 }}
              className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs font-semibold uppercase tracking-[0.2em]"
            >
              <span className="text-[#20D9FF]">SECURE</span>
              <span className="text-[#B8C3D9]">•</span>
              <span className="text-[#F5F7FF]">LEARN</span>
              <span className="text-[#B8C3D9]">•</span>
              <span className="text-[#FFAA45]">BUILD</span>
              <span className="text-[#B8C3D9]">•</span>
              <span className="text-[#F5F7FF]">GROW</span>
            </motion.p>

            <p className="max-w-md text-[15px] leading-relaxed text-[#B8C3D9]">
              MAKAUT B.Tech semester-wise examination suggestions delivered manually
              after payment verification.
            </p>

            {/* Three animated contact cards */}
            <div className="grid max-w-md gap-2.5">
              <a
                href={`mailto:${SUPPORT_CONFIG.email}`}
                className="group flex items-center gap-3 rounded-xl border border-white/15 bg-[#090D18]/85 px-3.5 py-2.5 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#20D9FF]/60 hover:shadow-[0_0_20px_rgba(32,217,255,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20D9FF]/60"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#20D9FF]/40 bg-[#20D9FF]/10 text-[#20D9FF]">
                  <Mail className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-[#B8C3D9]">
                    Email
                  </span>
                  <span className="block truncate font-mono text-xs font-semibold text-[#F5F7FF] group-hover:text-[#20D9FF]">
                    {SUPPORT_CONFIG.email}
                  </span>
                </span>
              </a>

              <a
                href={SUPPORT_CONFIG.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 rounded-xl border border-white/15 bg-[#090D18]/85 px-3.5 py-2.5 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FF8A24]/60 hover:shadow-[0_0_20px_rgba(255,138,36,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A24]/60"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#FF8A24]/45 bg-[#FF8A24]/15 text-[#FFAA45]">
                  <Send className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-[#B8C3D9]">
                    Telegram
                  </span>
                  <span className="block truncate font-mono text-xs font-semibold text-[#F5F7FF] group-hover:text-[#FFAA45]">
                    @tmsnsecurity
                  </span>
                </span>
              </a>

              <a
                href={SUPPORT_CONFIG.telegramCommunity}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 rounded-xl border border-[#9875FF]/35 bg-[#9875FF]/10 px-3.5 py-2.5 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#c084fc]/70 hover:shadow-[0_0_22px_rgba(152,117,255,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9875FF]/60"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#9875FF]/45 bg-[#9875FF]/15 text-[#d8b4fe]">
                  <Users className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-[#d8b4fe]">
                    Community
                  </span>
                  <span className="block text-xs font-medium leading-snug text-[#F5F7FF]">
                    {SUPPORT_CONFIG.communityMessage}
                  </span>
                </span>
              </a>
            </div>
          </div>

          {/* Three Navigation Columns */}
          <div className="grid gap-8 sm:grid-cols-3 lg:col-span-7 lg:pl-6">
            <AnimatedNavColumn
              title="Explore"
              accent="bg-[#20D9FF] shadow-[0_0_8px_#20D9FF]"
              links={EXPLORE_LINKS}
              delay={0.08}
              reducedMotion={prefersReduced}
            />
            <AnimatedNavColumn
              title="Platform"
              accent="bg-[#FF8A24] shadow-[0_0_8px_#FF8A24]"
              links={PLATFORM_LINKS}
              delay={0.16}
              reducedMotion={prefersReduced}
            />
            <AnimatedNavColumn
              title="Policies"
              accent="bg-[#9875FF] shadow-[0_0_8px_#9875FF]"
              links={POLICY_LINKS}
              delay={0.24}
              reducedMotion={prefersReduced}
            />
          </div>
        </div>

        {/* Dedicated Payment Trust Panel */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.12 }}
          className="mt-10 flex flex-col gap-3 rounded-2xl border border-[#20D9FF]/35 bg-[#090D18]/85 p-4 shadow-[0_0_24px_rgba(32,217,255,0.12)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:p-5"
        >
          <div className="flex items-start gap-3.5 sm:items-center">
            <motion.span
              animate={
                prefersReduced
                  ? undefined
                  : { scale: [1, 1.07, 1] }
              }
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#20D9FF]/45 bg-[#20D9FF]/10 text-[#20D9FF]"
            >
              <ShieldCheck className="h-6 w-6" />
            </motion.span>
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFAA45]">
                MANUAL PAYMENT VERIFICATION
              </p>
              <p className="mt-0.5 text-sm leading-relaxed text-[#F5F7FF]">
                All payments are verified manually via UPI bank confirmation before PDFs
                are dispatched.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Bottom Copyright Bar */}
        <div className="mt-8 border-t border-white/10 pt-6">
          <div
            aria-hidden="true"
            className="mb-5 h-px w-full bg-gradient-to-r from-transparent via-[#FF8A24]/45 to-transparent"
          />
          <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
            <p className="font-mono text-xs tracking-wider text-[#B8C3D9]">
              © {year}{" "}
              <span className="font-bold text-[#F5F7FF]">{BRAND.name}</span> •{" "}
              <span className="text-[#20D9FF]">{BRAND.signature}</span>
            </p>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FFAA45]">
              {BRAND.footerMotto}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
