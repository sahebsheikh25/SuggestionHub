"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Clock,
  FileText,
  Layers,
  Package,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TiltCard } from "@/components/ui/TiltCard";
import { WebGLErrorBoundary } from "@/components/three/WebGLErrorBoundary";

gsap.registerPlugin(ScrollTrigger);

const HowItWorksPortals3D = dynamic(
  () => import("@/components/three/HowItWorksPortals3D"),
  { ssr: false }
);

const DOMAIN_LABELS = ["CSE", "CSE-AI", "CSE-CS"] as const;
const VERIFICATION_STAGES = [
  { label: "Submitted", color: "text-[#20D9FF] border-[#20D9FF]/45 bg-[#20D9FF]/10" },
  {
    label: "Pending Verification",
    color: "text-[#FFAA45] border-[#FF8A24]/50 bg-[#FF8A24]/15",
  },
  {
    label: "Manual Check",
    color: "text-[#c8b5ff] border-[#9875FF]/45 bg-[#9875FF]/15",
  },
] as const;

/** Lightweight CSS/SVG fallback for mobile & WebGL-disabled browsers */
function PortalsFallback({ activeIndex }: { activeIndex: number }) {
  const tones = [
    { border: "border-[#3b82f6]", text: "text-[#7cb2ff]", glow: "shadow-[0_0_16px_rgba(59,130,246,0.4)]" },
    { border: "border-[#9875FF]", text: "text-[#c8b5ff]", glow: "shadow-[0_0_16px_rgba(152,117,255,0.4)]" },
    { border: "border-[#20D9FF]", text: "text-[#20D9FF]", glow: "shadow-[0_0_16px_rgba(32,217,255,0.4)]" },
  ];

  return (
    <div className="flex h-full w-full items-center justify-center gap-3 px-2">
      {DOMAIN_LABELS.map((label, idx) => {
        const active = activeIndex === idx;
        return (
          <motion.div
            key={label}
            animate={{ y: active ? -5 : 0, scale: active ? 1.08 : 0.96 }}
            transition={{ duration: 0.35 }}
            className={`relative flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 bg-[#090D18] ${tones[idx].border} ${active ? tones[idx].glow : "opacity-80"}`}
          >
            <div className="absolute -inset-1 rounded-full border border-dashed border-white/25" />
            <span className={`font-mono text-[10px] font-bold ${tones[idx].text}`}>
              {label}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

function StepOneVisual({
  reducedMotion,
  inView,
  isDesktop,
}: {
  reducedMotion: boolean;
  inView: boolean;
  isDesktop: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion || !inView) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % 3);
    }, 2000);
    return () => window.clearInterval(id);
  }, [reducedMotion, inView]);

  return (
    <div className="relative h-28 w-full overflow-hidden rounded-xl border border-white/10 bg-[#050914]/90">
      {isDesktop && inView ? (
        <WebGLErrorBoundary fallback={<PortalsFallback activeIndex={activeIndex} />}>
          <HowItWorksPortals3D activeIndex={activeIndex} reducedMotion={reducedMotion} />
        </WebGLErrorBoundary>
      ) : (
        <PortalsFallback activeIndex={activeIndex} />
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-1.5 flex items-center justify-center gap-2">
        {DOMAIN_LABELS.map((label, idx) => (
          <span
            key={label}
            className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider transition-colors ${
              activeIndex === idx
                ? "border border-[#FF8A24]/60 bg-[#FF8A24]/20 text-[#FFAA45]"
                : "text-[#B8C3D9]/80"
            }`}
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

function StepTwoVisual({
  reducedMotion,
  inView,
}: {
  reducedMotion: boolean;
  inView: boolean;
}) {
  const [activeSem, setActiveSem] = useState(1);

  useEffect(() => {
    if (reducedMotion || !inView) return;
    const id = window.setInterval(() => {
      setActiveSem((prev) => (prev >= 8 ? 1 : prev + 1));
    }, 1050);
    return () => window.clearInterval(id);
  }, [reducedMotion, inView]);

  const progressPct = ((activeSem - 1) / 7) * 100;

  return (
    <div className="flex h-28 w-full flex-col justify-center rounded-xl border border-white/10 bg-[#050914]/90 px-3 py-3">
      <div className="mb-3 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider">
        <span className="text-[#B8C3D9]">Semester Timeline</span>
        <span className="font-bold text-[#FFAA45]">Sem {activeSem} / 8</span>
      </div>

      <div className="relative flex items-center justify-between">
        {/* Track background */}
        <div
          aria-hidden="true"
          className="absolute left-2.5 right-2.5 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-white/15"
        />
        {/* Animated glowing progress beam */}
        <motion.div
          aria-hidden="true"
          animate={{ width: `calc((100% - 20px) * ${progressPct / 100})` }}
          transition={{ duration: reducedMotion ? 0 : 0.45, ease: "easeOut" }}
          className="absolute left-2.5 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-gradient-to-r from-[#20D9FF] via-[#9875FF] to-[#FF8A24] shadow-[0_0_12px_rgba(255,138,36,0.7)]"
        />

        {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => {
          const isCurrent = sem === activeSem;
          const isPassed = sem < activeSem;
          return (
            <button
              key={sem}
              type="button"
              onClick={() => setActiveSem(sem)}
              aria-label={`Highlight Semester ${sem}`}
              className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full border font-mono text-[10px] font-bold transition-all duration-300 ${
                isCurrent
                  ? "scale-110 border-[#FF8A24] bg-[#FF8A24] text-[#090D18] shadow-[0_0_14px_rgba(255,138,36,0.75)]"
                  : isPassed
                    ? "border-[#20D9FF]/70 bg-[#0d1f3a] text-[#20D9FF]"
                    : "border-white/20 bg-[#090D18] text-[#B8C3D9] hover:border-[#20D9FF]/60"
              }`}
            >
              {sem}
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-widest text-[#B8C3D9]">
        Tap node to preview • 1st – 8th
      </p>
    </div>
  );
}

function StepThreeVisual({
  hovered,
  reducedMotion,
}: {
  hovered: boolean;
  reducedMotion: boolean;
}) {
  return (
    <div
      className="relative flex h-28 w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#050914]/90"
      style={{ perspective: "700px" }}
    >
      {/* Left tilted PDF card */}
      <motion.div
        animate={
          reducedMotion
            ? { x: -42, rotateZ: -10, rotateY: 16 }
            : {
                x: hovered ? -56 : -40,
                y: hovered ? -4 : [0, -4, 0],
                rotateZ: hovered ? -15 : -9,
                rotateY: hovered ? 22 : 14,
              }
        }
        transition={{
          duration: hovered ? 0.35 : 3.2,
          repeat: hovered || reducedMotion ? 0 : Infinity,
          ease: "easeInOut",
        }}
        className="absolute flex h-[76px] w-[62px] flex-col justify-between rounded-lg border border-[#20D9FF]/45 bg-[#091529] p-2 shadow-lg"
      >
        <FileText className="h-3.5 w-3.5 text-[#20D9FF]" />
        <div>
          <span className="block h-1 w-8 rounded-full bg-white/25" />
          <span className="mt-1 block font-mono text-[10px] font-bold text-[#FFAA45]">
            ₹29
          </span>
        </div>
      </motion.div>

      {/* Right tilted Bundle card */}
      <motion.div
        animate={
          reducedMotion
            ? { x: 42, rotateZ: 10, rotateY: -16 }
            : {
                x: hovered ? 56 : 40,
                y: hovered ? -4 : [0, 4, 0],
                rotateZ: hovered ? 15 : 9,
                rotateY: hovered ? -22 : -14,
              }
        }
        transition={{
          duration: hovered ? 0.35 : 3.6,
          repeat: hovered || reducedMotion ? 0 : Infinity,
          ease: "easeInOut",
        }}
        className="absolute flex h-[76px] w-[62px] flex-col justify-between rounded-lg border border-[#9875FF]/55 bg-[#12102b] p-2 shadow-lg"
      >
        <Package className="h-3.5 w-3.5 text-[#c8b5ff]" />
        <div>
          <span className="block h-1 w-7 rounded-full bg-white/25" />
          <span className="mt-1 block font-mono text-[10px] font-bold text-[#FFAA45]">
            ₹149
          </span>
        </div>
      </motion.div>

      {/* Center hero subject sheet */}
      <motion.div
        animate={
          reducedMotion
            ? { y: 0 }
            : { y: hovered ? -7 : [0, -5, 0], scale: hovered ? 1.07 : 1 }
        }
        transition={{
          duration: hovered ? 0.3 : 2.8,
          repeat: hovered || reducedMotion ? 0 : Infinity,
          ease: "easeInOut",
        }}
        className="relative z-10 flex h-[84px] w-[72px] flex-col justify-between rounded-lg border border-[#FF8A24]/60 bg-[#0b1428] p-2.5 shadow-[0_0_20px_rgba(255,138,36,0.28)]"
      >
        <div className="flex items-center justify-between">
          <Layers className="h-3.5 w-3.5 text-[#FF8A24]" />
          <span className="font-mono text-[8px] font-bold text-[#20D9FF]">PDF</span>
        </div>
        <div className="space-y-1">
          <span className="block h-1 w-10 rounded-full bg-[#FF8A24]/80" />
          <span className="block h-1 w-8 rounded-full bg-white/30" />
          <span className="block h-1 w-11 rounded-full bg-white/20" />
        </div>
        <span className="font-mono text-[9px] font-bold text-[#F5F7FF]">CODE</span>
      </motion.div>
    </div>
  );
}

/** Flat, sharp, purely illustrative QR pattern (not a real payment QR; zero 3D skew on QR itself) */
const ILLUSTRATIVE_QR_CELLS = [
  1,1,1,0,1,0,1,
  1,0,1,1,0,1,1,
  1,1,1,0,1,0,1,
  0,1,0,1,1,0,0,
  1,0,1,0,1,1,1,
  1,1,0,1,0,0,1,
  1,0,1,1,1,0,1,
];

function StepFourVisual({
  reducedMotion,
  inView,
}: {
  reducedMotion: boolean;
  inView: boolean;
}) {
  const [stageIdx, setStageIdx] = useState(0);

  useEffect(() => {
    if (reducedMotion || !inView) return;
    const id = window.setInterval(() => {
      setStageIdx((prev) => (prev + 1) % VERIFICATION_STAGES.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, [reducedMotion, inView]);

  const activeStage = VERIFICATION_STAGES[stageIdx];

  return (
    <div className="flex h-28 w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#050914]/90 px-3 py-2.5">
      {/* Strictly FLAT, crisp illustrative QR box (no rotation or distortion) */}
      <div className="shrink-0 rounded-lg border border-white/25 bg-white p-1.5 shadow-md">
        <div
          aria-hidden="true"
          className="grid h-[58px] w-[58px] grid-cols-7 gap-[2px]"
        >
          {ILLUSTRATIVE_QR_CELLS.map((bit, i) => (
            <span
              key={i}
              className={bit ? "bg-[#090D18]" : "bg-white"}
            />
          ))}
        </div>
        <p className="mt-0.5 text-center font-mono text-[6px] font-bold uppercase tracking-wider text-[#334155]">
          Sample QR
        </p>
      </div>

      {/* Honest animated manual verification status sequence */}
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#B8C3D9]">
          <Clock className="h-3 w-3 shrink-0 text-[#FFAA45]" />
          <span className="truncate">UPI Manual Status</span>
        </div>

        <motion.div
          key={activeStage.label}
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${activeStage.color}`}
        >
          <ShieldCheck className="h-3 w-3 shrink-0" />
          <span className="truncate">{activeStage.label}</span>
        </motion.div>

        <div className="flex gap-1.5 pt-0.5">
          {VERIFICATION_STAGES.map((stage, idx) => (
            <span
              key={stage.label}
              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                idx <= stageIdx ? "bg-[#FF8A24]" : "bg-white/15"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

const STEPS = [
  {
    step: "01",
    title: "Choose Domain",
    description: "Select CSE, CSE-AI, or CSE-CS.",
  },
  {
    step: "02",
    title: "Select Semester",
    description: "Pick your semester from 1st through 8th.",
  },
  {
    step: "03",
    title: "Explore Subjects",
    description: "Review paper codes, ₹29 suggestions (+ FREE Micro notes), or ₹149 semester bundles.",
  },
  {
    step: "04",
    title: "Place Your Order",
    description: "Complete checkout via personal UPI and track manual verification status.",
  },
] as const;

export function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = usePrefersReducedMotion();
  const [inView, setInView] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setIsDesktop(window.innerWidth >= 1024);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? false);
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Progressive horizontal line (desktop)
      gsap.fromTo(
        ".hiw-line-horizontal",
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "power2.out",
          transformOrigin: "left center",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            end: "center 45%",
            scrub: 0.6,
          },
        }
      );

      // Progressive vertical line (mobile)
      gsap.fromTo(
        ".hiw-line-vertical",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "power2.out",
          transformOrigin: "top center",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            end: "bottom 55%",
            scrub: 0.6,
          },
        }
      );

      // Sequential card entrance with depth (fast, reliable trigger on all viewports)
      gsap.from(".hiw-step-card", {
        y: 22,
        opacity: 0,
        scale: 0.97,
        duration: 0.45,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "opacity,transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 90%",
          once: true,
        },
      });
    }, sectionRef);

    const rafId = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [prefersReduced]);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#090D18]/90 px-5 py-10 shadow-glass backdrop-blur-xl sm:px-8 sm:py-12">
        {/* Soft atmospheric orange / cyan / violet accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-0 h-56 w-56 rounded-full bg-[#20D9FF]/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 bottom-0 h-56 w-56 rounded-full bg-[#FF8A24]/10 blur-3xl"
        />

        <div className="relative">
          <SectionHeader
            eyebrow="Simple Process"
            title="How It"
            highlight="Works"
            description="Four clear steps from finding your department to placing your suggestion order."
            align="center"
          />

          <div className="relative mt-10">
            {/* Desktop horizontal connecting line + scroll-scrubbed glowing beam */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-14 right-14 top-7 hidden h-[2px] rounded-full bg-white/10 lg:block"
            >
              <div className="hiw-line-horizontal h-full w-full rounded-full bg-gradient-to-r from-[#20D9FF] via-[#9875FF] to-[#FF8A24] shadow-[0_0_14px_rgba(255,138,36,0.55)]" />
            </div>

            {/* Mobile vertical connecting line + scroll-scrubbed glowing beam */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-10 left-[21px] top-6 w-[2px] rounded-full bg-white/10 md:hidden"
            >
              <div className="hiw-line-vertical h-full w-full rounded-full bg-gradient-to-b from-[#20D9FF] via-[#9875FF] to-[#FF8A24] shadow-[0_0_12px_rgba(32,217,255,0.55)]" />
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-5">
              {STEPS.map((item, idx) => (
                <div
                  key={item.step}
                  className="hiw-step-card relative pl-12 md:pl-0"
                  onMouseEnter={() => setHoveredStep(idx)}
                  onMouseLeave={() => setHoveredStep(null)}
                >
                  {/* Mobile timeline node aligned with vertical beam */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-1 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border font-mono text-xs font-bold transition-all duration-300 md:hidden ${
                      hoveredStep === idx
                        ? "border-[#FF8A24] bg-[#FF8A24] text-[#090D18] shadow-neon-orange"
                        : "border-[#FF8A24]/60 bg-[#090D18] text-[#FFAA45] shadow-[0_0_12px_rgba(255,138,36,0.3)]"
                    }`}
                  >
                    {item.step}
                  </span>

                  <TiltCard maxTilt={5} className="h-full">
                    <div className="group flex h-full flex-col justify-between rounded-2xl border border-white/15 bg-[#0c1324]/90 p-5 transition-all duration-300 hover:border-[#FF8A24]/55 hover:shadow-neon-orange">
                      <div>
                        {/* Desktop & tablet glowing step indicator */}
                        <div className="mb-4 hidden items-center justify-between md:flex">
                          <span
                            className={`flex h-10 w-10 items-center justify-center rounded-full border font-mono text-xs font-bold transition-all duration-300 ${
                              hoveredStep === idx
                                ? "scale-110 border-[#FF8A24] bg-[#FF8A24] text-[#090D18] shadow-neon-orange"
                                : "border-[#FF8A24]/55 bg-[#090D18] text-[#FFAA45] shadow-[0_0_16px_rgba(255,138,36,0.28)]"
                            }`}
                          >
                            {item.step}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B8C3D9]">
                            Step {item.step}
                          </span>
                        </div>

                        {/* Animated visual per step */}
                        {idx === 0 && (
                          <StepOneVisual
                            reducedMotion={prefersReduced}
                            inView={inView}
                            isDesktop={isDesktop}
                          />
                        )}
                        {idx === 1 && (
                          <StepTwoVisual reducedMotion={prefersReduced} inView={inView} />
                        )}
                        {idx === 2 && (
                          <StepThreeVisual
                            hovered={hoveredStep === 2}
                            reducedMotion={prefersReduced}
                          />
                        )}
                        {idx === 3 && (
                          <StepFourVisual
                            reducedMotion={prefersReduced}
                            inView={inView}
                          />
                        )}

                        <h3 className="type-h3 mt-4 font-display font-bold uppercase tracking-wide text-[#F5F7FF] transition-colors group-hover:text-[#FFAA45]">
                          {item.step} — {item.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#B8C3D9]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </TiltCard>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
