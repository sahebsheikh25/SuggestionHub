"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CheckCircle2,
  Clock,
  FileText,
  Filter,
  Search,
  ShoppingCart,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { BRAND } from "@/config/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TiltCard } from "@/components/ui/TiltCard";
import { WebGLErrorBoundary } from "@/components/three/WebGLErrorBoundary";

gsap.registerPlugin(ScrollTrigger);

const WhyChoose3DCanvas = dynamic(
  () => import("@/components/three/WhyChoose3DCanvas"),
  { ssr: false }
);

/** Fallback for mobile & WebGL-disabled browsers (Feature 01) */
function PortalsFallback({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="flex h-full w-full items-center justify-center gap-3 px-3">
      {[
        { label: "CSE", ring: "border-[#3b82f6] text-[#7db4ff]" },
        { label: "AI", ring: "border-[#20D9FF] text-[#20D9FF]" },
        { label: "CS", ring: "border-[#38bdf8] text-[#9be8ff]" },
      ].map((p, idx) => (
        <motion.div
          key={p.label}
          animate={reducedMotion ? undefined : { y: [0, -4, 0] }}
          transition={{ duration: 2.6 + idx * 0.4, repeat: Infinity, ease: "easeInOut" }}
          className={`relative flex h-12 w-12 items-center justify-center rounded-full border-2 bg-[#090D18] font-mono text-[11px] font-bold ${p.ring}`}
        >
          <span className="absolute -inset-1 rounded-full border border-dashed border-[#20D9FF]/35" />
          {p.label}
        </motion.div>
      ))}
    </div>
  );
}

/** Fallback for mobile & WebGL-disabled browsers (Feature 02) */
function NotesFallback({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <motion.div
        animate={reducedMotion ? undefined : { y: [0, -4, 0], rotateZ: [-2, 1, -2] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="relative flex h-20 w-24 flex-col justify-between rounded-lg border border-[#FF8A24]/60 bg-[#121629] p-2.5 shadow-[0_0_20px_rgba(255,138,36,0.25)]"
      >
        <div className="flex items-center justify-between">
          <FileText className="h-4 w-4 text-[#FF8A24]" />
          <span className="rounded bg-[#FF8A24]/20 px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#FFC15A]">
            TOPIC
          </span>
        </div>
        <div className="space-y-1.5">
          <span className="block h-1.5 w-14 rounded-full bg-[#FF8A24]" />
          <span className="block h-1 w-16 rounded-full bg-white/30" />
          <span className="block h-1 w-12 rounded-full bg-[#FFC15A]/70" />
        </div>
      </motion.div>
    </div>
  );
}

const DISCOVERY_CHIPS = ["CSE", "Sem 7", "Code"] as const;

/** Feature 03 — Animated 3D-perspective search & filter discovery visual */
function DiscoveryVisual({
  hovered,
  reducedMotion,
  inView,
}: {
  hovered: boolean;
  reducedMotion: boolean;
  inView: boolean;
}) {
  const [chipIdx, setChipIdx] = useState(0);

  useEffect(() => {
    if (reducedMotion || !inView) return;
    const id = window.setInterval(() => {
      setChipIdx((prev) => (prev + 1) % DISCOVERY_CHIPS.length);
    }, 1700);
    return () => window.clearInterval(id);
  }, [reducedMotion, inView]);

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-3"
      style={{ perspective: "650px" }}
    >
      {/* Search bar with subtle scanning light sweep */}
      <div className="relative flex items-center gap-2 overflow-hidden rounded-lg border border-[#9875FF]/45 bg-[#090D18]/95 px-2.5 py-1.5">
        <Search className="h-3.5 w-3.5 shrink-0 text-[#20D9FF]" />
        <span className="truncate font-mono text-[10px] text-[#B8C3D9]">
          PEC-CS701B • Search...
        </span>
        {!reducedMotion && inView && (
          <motion.span
            aria-hidden="true"
            animate={{ x: ["-120%", "340%"] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-transparent via-[#20D9FF]/35 to-transparent"
          />
        )}
      </div>

      {/* Filter chips animating into active state */}
      <div className="flex items-center gap-1.5">
        <Filter className="h-3 w-3 shrink-0 text-[#9875FF]" />
        {DISCOVERY_CHIPS.map((chip, idx) => {
          const active = chipIdx === idx;
          return (
            <span
              key={chip}
              className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold uppercase transition-all duration-300 ${
                active
                  ? "border-[#20D9FF] bg-[#20D9FF]/15 text-[#20D9FF] shadow-[0_0_10px_rgba(32,217,255,0.3)]"
                  : "border-white/15 bg-white/[0.04] text-[#B8C3D9]"
              }`}
            >
              {chip}
            </span>
          );
        })}
      </div>

      {/* Sliding mini subject result cards */}
      <div className="flex gap-2">
        {[
          { code: "PEC-CS701B", name: "Cloud", accent: "border-[#9875FF]/45" },
          { code: "HSMC701", name: "PM & Ent.", accent: "border-[#20D9FF]/45" },
        ].map((item, idx) => (
          <motion.div
            key={item.code}
            animate={
              reducedMotion
                ? undefined
                : {
                    y: hovered ? -3 : [0, idx === 0 ? -2 : 2, 0],
                    rotateY: hovered ? (idx === 0 ? 6 : -6) : 0,
                  }
            }
            transition={{
              duration: hovered ? 0.3 : 2.8,
              repeat: hovered || reducedMotion ? 0 : Infinity,
              ease: "easeInOut",
            }}
            className={`min-w-0 flex-1 rounded-lg border bg-[#0c1428]/95 px-2 py-1.5 ${item.accent}`}
          >
            <p className="truncate font-mono text-[8px] font-bold text-[#20D9FF]">
              {item.code}
            </p>
            <p className="truncate font-sans text-[10px] font-semibold text-[#F5F7FF]">
              {item.name}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/** Feature 04 — Floating ₹29/₹150 order card + honest manual status timeline */
function OrderingVisual({
  hovered,
  reducedMotion,
  inView,
}: {
  hovered: boolean;
  reducedMotion: boolean;
  inView: boolean;
}) {
  const [verifiedPreview, setVerifiedPreview] = useState(false);

  useEffect(() => {
    if (reducedMotion || !inView) return;
    const id = window.setInterval(() => {
      setVerifiedPreview((prev) => !prev);
    }, 2400);
    return () => window.clearInterval(id);
  }, [reducedMotion, inView]);

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between p-3"
      style={{ perspective: "650px" }}
    >
      {/* Floating order header + ₹29 / ₹150 price badges */}
      <div className="flex items-center justify-between gap-2">
        <motion.div
          animate={reducedMotion ? undefined : { y: hovered ? -3 : [0, -2, 0] }}
          transition={{ duration: 2.6, repeat: hovered || reducedMotion ? 0 : Infinity }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#25D6A2]/45 bg-[#25D6A2]/10 px-2 py-1"
        >
          <ShoppingCart className="h-3.5 w-3.5 text-[#25D6A2]" />
          <span className="font-mono text-[9px] font-bold uppercase text-[#25D6A2]">
            UPI Order
          </span>
        </motion.div>

        <div className="flex items-center gap-1.5">
          <motion.span
            animate={reducedMotion ? undefined : { scale: [1, 1.06, 1] }}
            transition={{ duration: 2.2, repeat: Infinity }}
            className="rounded-md border border-[#20D9FF]/45 bg-[#20D9FF]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#20D9FF]"
          >
            ₹29
          </motion.span>
          <motion.span
            animate={reducedMotion ? undefined : { scale: [1, 1.06, 1] }}
            transition={{ duration: 2.2, delay: 0.7, repeat: Infinity }}
            className="rounded-md border border-[#25D6A2]/45 bg-[#25D6A2]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#25D6A2]"
          >
            ₹149
          </motion.span>
        </div>
      </div>

      {/* Honest manual verification timeline (Pending Verification -> Verified) */}
      <div className="space-y-2 rounded-lg border border-white/10 bg-[#090D18]/90 px-2.5 py-2">
        <div className="flex items-center justify-between gap-2 text-[9px] font-mono uppercase">
          <span
            className={`inline-flex items-center gap-1 font-bold transition-colors ${
              !verifiedPreview ? "text-[#FFAA45]" : "text-[#B8C3D9]"
            }`}
          >
            <Clock className="h-3 w-3 shrink-0" /> Pending Verification
          </span>
          <span
            className={`inline-flex items-center gap-1 font-bold transition-colors ${
              verifiedPreview ? "text-[#25D6A2]" : "text-[#B8C3D9]/70"
            }`}
          >
            <CheckCircle2 className="h-3 w-3 shrink-0" /> Verified
          </span>
        </div>

        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            animate={{ width: verifiedPreview ? "100%" : "48%" }}
            transition={{ duration: reducedMotion ? 0 : 0.65, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-[#20D9FF] to-[#25D6A2]"
          />
        </div>

        <p className="font-mono text-[8px] uppercase tracking-wider text-[#B8C3D9]">
          Manual owner check • Email/WhatsApp delivery
        </p>
      </div>
    </div>
  );
}

const FEATURES = [
  {
    id: "resources",
    number: "01",
    title: "Semester-wise academic resources",
    description:
      "Organized strictly by department (CSE, CSE-AI, CSE-CS) and semester so subject codes never collide.",
    border: "hover:border-[#20D9FF]/60 hover:shadow-[0_0_26px_rgba(32,217,255,0.28)]",
    badge: "border-[#20D9FF]/45 bg-[#20D9FF]/10 text-[#20D9FF]",
    dot: "bg-[#20D9FF]",
    tag: "CSE • CSE-AI • CSE-CS",
  },
  {
    id: "preparation",
    number: "02",
    title: "Exam-focused preparation",
    description:
      "Concise subject suggestions built around paper codes and structured semester planning.",
    border: "hover:border-[#FF8A24]/60 hover:shadow-[0_0_26px_rgba(255,138,36,0.28)]",
    badge: "border-[#FF8A24]/50 bg-[#FF8A24]/15 text-[#FFAA45]",
    dot: "bg-[#FF8A24]",
    tag: "Structured Notes",
  },
  {
    id: "discovery",
    number: "03",
    title: "Easy subject discovery",
    description:
      "Search by subject name or paper code, filter by department or semester, and inspect full details.",
    border: "hover:border-[#9875FF]/60 hover:shadow-[0_0_26px_rgba(152,117,255,0.3)]",
    badge: "border-[#9875FF]/45 bg-[#9875FF]/15 text-[#cbb8ff]",
    dot: "bg-[#9875FF]",
    tag: "Search & Filter",
  },
  {
    id: "ordering",
    number: "04",
    title: "Simple ordering experience",
    description:
      "Clear ₹29 (+ FREE Micro) / ₹149 bundle pricing, personal UPI checkout, and manual verification.",
    border: "hover:border-[#25D6A2]/60 hover:shadow-[0_0_26px_rgba(37,214,162,0.26)]",
    badge: "border-[#25D6A2]/45 bg-[#25D6A2]/10 text-[#25D6A2]",
    dot: "bg-[#25D6A2]",
    tag: "Manual UPI Check",
  },
] as const;

export function WhyChooseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = usePrefersReducedMotion();
  const [inView, setInView] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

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
      gsap.from(".wc-feature-card", {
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
      aria-labelledby="why-choose-heading"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
    >
      <SectionHeader
        eyebrow="Built for Students"
        title="Why Choose"
        highlight={BRAND.name}
        description="Honest catalog organization, transparent pricing, and a clean experience designed around focused exam preparation."
        align="center"
      />

      <div className="relative mt-10">
        {/* Subtle glowing 4-color connector between cards on desktop */}
        <div
          aria-hidden="true"
          style={{
            background:
              "linear-gradient(90deg, rgba(32,217,255,0.45) 0%, rgba(255,138,36,0.5) 35%, rgba(152,117,255,0.5) 68%, rgba(37,214,162,0.48) 100%)",
          }}
          className="pointer-events-none absolute left-16 right-16 top-16 hidden h-px lg:block"
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, idx) => (
            <div
              key={feature.id}
              className="wc-feature-card relative h-full"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <TiltCard maxTilt={5} className="h-full">
                <article
                  className={`flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-[#090D18]/90 p-5 shadow-glass backdrop-blur-xl transition-all duration-300 ${feature.border}`}
                >
                  <div>
                    {/* Visual stage — distinct animation & identity per card */}
                    <div className="relative h-32 w-full overflow-hidden rounded-xl border border-white/10 bg-[#050914]/95">
                      {idx === 0 &&
                        (isDesktop && inView ? (
                          <WebGLErrorBoundary
                            fallback={<PortalsFallback reducedMotion={prefersReduced} />}
                          >
                            <WhyChoose3DCanvas
                              variant="portals"
                              hovered={hoveredIdx === 0}
                              reducedMotion={prefersReduced}
                            />
                          </WebGLErrorBoundary>
                        ) : (
                          <PortalsFallback reducedMotion={prefersReduced} />
                        ))}

                      {idx === 1 &&
                        (isDesktop && inView ? (
                          <WebGLErrorBoundary
                            fallback={<NotesFallback reducedMotion={prefersReduced} />}
                          >
                            <WhyChoose3DCanvas
                              variant="notes"
                              hovered={hoveredIdx === 1}
                              reducedMotion={prefersReduced}
                            />
                          </WebGLErrorBoundary>
                        ) : (
                          <NotesFallback reducedMotion={prefersReduced} />
                        ))}

                      {idx === 2 && (
                        <DiscoveryVisual
                          hovered={hoveredIdx === 2}
                          reducedMotion={prefersReduced}
                          inView={inView}
                        />
                      )}

                      {idx === 3 && (
                        <OrderingVisual
                          hovered={hoveredIdx === 3}
                          reducedMotion={prefersReduced}
                          inView={inView}
                        />
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${feature.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${feature.dot}`} />
                        {feature.tag}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-[#B8C3D9]">
                        {feature.number}
                      </span>
                    </div>

                    <h3 className="type-h3 mt-3 font-display font-bold tracking-wide text-[#F5F7FF]">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#B8C3D9]">
                      {feature.description}
                    </p>
                  </div>
                </article>
              </TiltCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
