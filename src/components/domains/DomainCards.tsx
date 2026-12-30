"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, BrainCircuit, Cpu, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { DOMAINS } from "@/data/domains";
import { getDomainStats } from "@/data/catalog";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { WebGLErrorBoundary } from "@/components/three/WebGLErrorBoundary";
import type { Domain } from "@/types/academic";
import { cn } from "@/lib/utils";

const DomainPortal3D = dynamic(() => import("@/components/three/DomainPortal3D"), {
  ssr: false,
});

const DOMAIN_STYLES: Record<
  Domain["id"],
  {
    code: string;
    stageBg: string;
    cardGlow: string;
    tagBadge: string;
    codePill: string;
    exploreBtn: string;
    subtitleText: string;
  }
> = {
  cse: {
    code: "CORE // 01",
    stageBg:
      "border-[#3b82f6]/35 bg-[radial-gradient(circle_at_50%_45%,rgba(37,99,235,0.34),rgba(7,13,31,0.96)_72%)]",
    cardGlow:
      "border-[#3b82f6]/25 bg-gradient-to-br from-[#0b1938]/90 via-[#070d1f]/95 to-[#050914] hover:border-[#20D9FF]/70 hover:shadow-[0_0_32px_rgba(37,99,235,0.38)]",
    tagBadge: "border-[#3b82f6]/40 bg-[#3b82f6]/15 text-[#93c5fd]",
    codePill: "border-[#20D9FF]/50 bg-[#050914]/85 text-[#20D9FF]",
    exploreBtn:
      "border-[#20D9FF]/50 bg-[#20D9FF]/15 text-[#20D9FF] group-hover:bg-[#20D9FF] group-hover:text-[#090D18]",
    subtitleText: "text-[#7cc4ff]",
  },
  "cse-ai": {
    code: "AI // 02",
    stageBg:
      "border-[#9875FF]/40 bg-[radial-gradient(circle_at_50%_45%,rgba(152,117,255,0.34),rgba(9,10,28,0.96)_72%)]",
    cardGlow:
      "border-[#9875FF]/25 bg-gradient-to-br from-[#191138]/90 via-[#0b0d24]/95 to-[#050914] hover:border-[#c084fc]/75 hover:shadow-[0_0_32px_rgba(152,117,255,0.4)]",
    tagBadge: "border-[#9875FF]/45 bg-[#9875FF]/15 text-[#d8b4fe]",
    codePill: "border-[#c084fc]/55 bg-[#050914]/85 text-[#d8b4fe]",
    exploreBtn:
      "border-[#9875FF]/55 bg-[#9875FF]/15 text-[#d8b4fe] group-hover:bg-[#9875FF] group-hover:text-[#090D18]",
    subtitleText: "text-[#c4b5fd]",
  },
  "cse-cs": {
    code: "SEC // 03",
    stageBg:
      "border-[#25D6A2]/35 bg-[radial-gradient(circle_at_50%_45%,rgba(37,214,162,0.28),rgba(244,63,94,0.08)_48%,rgba(6,14,24,0.97)_76%)]",
    cardGlow:
      "border-[#25D6A2]/25 bg-gradient-to-br from-[#07212a]/90 via-[#090d1c]/95 to-[#050914] hover:border-[#25D6A2]/70 hover:shadow-[0_0_32px_rgba(37,214,162,0.34)]",
    tagBadge: "border-[#25D6A2]/40 bg-[#25D6A2]/15 text-[#6ef0c8]",
    codePill: "border-[#25D6A2]/50 bg-[#050914]/85 text-[#25D6A2]",
    exploreBtn:
      "border-[#25D6A2]/50 bg-[#25D6A2]/15 text-[#25D6A2] group-hover:bg-[#25D6A2] group-hover:text-[#090D18]",
    subtitleText: "text-[#6ef0c8]",
  },
};

function FallbackPortal({ domain }: { domain: Domain }) {
  const Icon =
    domain.id === "cse-cs" ? ShieldCheck : domain.id === "cse-ai" ? BrainCircuit : Cpu;
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-full border-2 border-cyan-neon/50 bg-[#090D18]/90 text-white shadow-neon-cyan">
        <Icon className="h-7 w-7 text-[#20D9FF]" />
        <span className="font-mono text-[10px] font-bold">{domain.code}</span>
      </div>
    </div>
  );
}

function TiltDomainCard({ domain, index }: { domain: Domain; index: number }) {
  const prefersReduced = usePrefersReducedMotion();
  const [tilt, setTilt] = useState<{ rx: number; ry: number } | null>(null);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [canUse3D, setCanUse3D] = useState(false);
  const cardRef = useRef<HTMLAnchorElement>(null);
  const stats = getDomainStats(domain.id);

  // Enable WebGL portal scenes only on wider screens to prevent mobile GPU context crashes
  useEffect(() => {
    const update = () => setCanUse3D(window.innerWidth >= 640);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Mount/unmount each portal's WebGL canvas as it enters/leaves view to avoid hitting browser WebGL context limits
  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin: "200px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const handleMouseMove = (event: MouseEvent<HTMLAnchorElement>) => {
    if (prefersReduced) return;
    if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 8,
      ry: (x - 0.5) * 8,
    });
  };

  const resetTilt = () => {
    setTilt(null);
    setHovered(false);
  };

  const style = DOMAIN_STYLES[domain.id];

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: "easeOut" }}
      className="h-full"
    >
      <Link
        ref={cardRef}
        href={`/domains/${domain.id}`}
        onMouseEnter={() => setHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        style={
          tilt
            ? {
                transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              }
            : undefined
        }
        className={cn(
          "group relative isolate flex h-full touch-manipulation flex-col justify-between overflow-hidden rounded-2xl border p-5 transition-all duration-300 ease-out active:scale-[0.99] sm:p-6",
          tilt && "card-3d-tilt",
          style.cardGlow
        )}
      >
        <div>
          {/* ACTUAL REAL THREE.JS 3D PORTAL OBJECT (desktop/tablet; crisp fallback on phones) */}
          <div
            className={cn(
              "relative aspect-[16/10] w-full overflow-hidden rounded-xl border sm:aspect-[16/12]",
              style.stageBg
            )}
          >
            {inView && canUse3D ? (
              <WebGLErrorBoundary fallback={<FallbackPortal domain={domain} />}>
                <DomainPortal3D
                  domainId={domain.id}
                  hovered={hovered}
                  reducedMotion={prefersReduced}
                />
              </WebGLErrorBoundary>
            ) : (
              <FallbackPortal domain={domain} />
            )}
            <span
              className={cn(
                "pointer-events-none absolute bottom-3 right-3 rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold tracking-[0.18em] backdrop-blur-md",
                style.codePill
              )}
            >
              {style.code}
            </span>
          </div>

          <div className="mt-5 flex items-center justify-between gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#B8C3D9]">
              {domain.subtitle}
            </span>
            <ArrowUpRight className="h-5 w-5 text-[#B8C3D9] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#F5F7FF]" />
          </div>

          <h3 className="type-h2 mt-2 font-display font-bold uppercase tracking-wider text-[#F5F7FF]">
            {domain.code}
          </h3>
          <p className={cn("mt-1 font-sans text-sm font-semibold", style.subtitleText)}>
            {domain.name}
          </p>

          <p className="mt-2.5 text-sm leading-relaxed text-[#B8C3D9]">
            {domain.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {domain.focusAreas.map((area) => (
              <span
                key={area}
                className={cn(
                  "rounded-lg border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider",
                  style.tagBadge
                )}
              >
                {area}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4">
          <div className="flex gap-5">
            <div>
              <p className="font-mono text-base font-bold text-[#F5F7FF]">
                {stats.totalSubjects}
              </p>
              <p className="text-[11px] uppercase tracking-wider text-[#B8C3D9]">
                Subjects
              </p>
            </div>
            <div>
              <p className="font-mono text-base font-bold text-[#FFAA45]">
                {stats.activeSemesters.length > 0
                  ? `Sem ${stats.activeSemesters.join(",")}`
                  : "Soon"}
              </p>
              <p className="text-[11px] uppercase tracking-wider text-[#B8C3D9]">
                Active
              </p>
            </div>
          </div>
          <span
            className={cn(
              "relative inline-flex min-h-[40px] items-center gap-1.5 overflow-hidden rounded-lg border px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-all duration-300",
              style.exploreBtn
            )}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/30 transition-transform duration-700 ease-out group-hover:translate-x-[400%]"
            />
            <span className="relative flex items-center gap-1">
              Explore <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

export function DomainCards() {
  return (
    <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
      {DOMAINS.map((domain, index) => (
        <TiltDomainCard key={domain.id} domain={domain} index={index} />
      ))}
    </div>
  );
}
