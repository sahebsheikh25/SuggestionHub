"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { Globe } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { WebGLErrorBoundary } from "@/components/three/WebGLErrorBoundary";

const DomainNetworkGlobe3D = dynamic(
  () => import("@/components/three/DomainNetworkGlobe3D"),
  { ssr: false }
);

function GlobeFallback() {
  return (
    <div aria-hidden="true" className="flex h-full w-full items-center justify-center">
      <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-[#20D9FF]/45 bg-[#090D18]/80 shadow-[0_0_28px_rgba(32,217,255,0.25)]">
        <Globe className="h-12 w-12 text-[#20D9FF]" />
      </div>
    </div>
  );
}

/**
 * Interactive 3D Academic Network Globe displayed in the Domain section
 * on BOTH desktop and mobile viewports (lazy-mounted via IntersectionObserver).
 */
export function DomainNetworkGlobeStage() {
  const prefersReduced = usePrefersReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = stageRef.current;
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

  return (
    <motion.div
      ref={stageRef}
      initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className="relative mt-6 overflow-hidden rounded-2xl border border-[#20D9FF]/30 bg-gradient-to-br from-[#070f24]/95 via-[#090D18]/95 to-[#120e28]/95 shadow-glass"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 top-1/2 h-48 w-48 -translate-y-1/2 rounded-full bg-[#3b82f6]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-1/2 h-48 w-48 -translate-y-1/2 rounded-full bg-[#25D6A2]/15 blur-3xl"
      />

      <div className="relative h-[220px] w-full sm:h-[260px] lg:h-[290px]">
        {inView ? (
          <WebGLErrorBoundary fallback={<GlobeFallback />}>
            <DomainNetworkGlobe3D reducedMotion={prefersReduced} />
          </WebGLErrorBoundary>
        ) : (
          <GlobeFallback />
        )}

        {/* Minimal legend chips matching existing domain color identities */}
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-wrap items-center justify-center gap-2 px-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3b82f6]/50 bg-[#090D18]/85 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#7cb2ff] backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3b82f6]" /> CSE
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9875FF]/50 bg-[#090D18]/85 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#d4c5ff] backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#9875FF]" /> CSE-AI
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#25D6A2]/50 bg-[#090D18]/85 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#6ef0c8] backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#25D6A2]" /> CSE-CS
          </span>
        </div>
      </div>
    </motion.div>
  );
}
