"use client";

import dynamic from "next/dynamic";
import { Cpu, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { WebGLErrorBoundary } from "@/components/three/WebGLErrorBoundary";

function FallbackEmblem({ variant }: { variant: "shield" | "orbit" }) {
  const Icon = variant === "shield" ? ShieldCheck : Cpu;
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center"
    >
      <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-cyan-neon/35 bg-navy-950/80 shadow-neon-cyan">
        <div className="absolute inset-2 rounded-full border border-dashed border-violet-electric/45" />
        <Icon className="h-10 w-10 text-cyan-neon" />
      </div>
    </div>
  );
}

const Brand3DCanvas = dynamic(() => import("@/components/three/Brand3DCanvas"), {
  ssr: false,
});

/**
 * Lazy-loaded, mobile-safe 3D brand centerpiece used on About, Contact,
 * Domains, and Semesters pages with clean CSS fallback for low-end/mobile devices.
 */
export function BrandSceneAccent({
  variant = "shield",
  className = "h-44 w-full sm:h-52",
}: {
  variant?: "shield" | "orbit";
  className?: string;
}) {
  const prefersReduced = usePrefersReducedMotion();
  const [enable3D, setEnable3D] = useState(false);

  useEffect(() => {
    const update = () => setEnable3D(!prefersReduced && window.innerWidth >= 640);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [prefersReduced]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-cyan-neon/15 via-blue-500/10 to-violet-electric/20 blur-2xl"
      />
      {enable3D ? (
        <WebGLErrorBoundary fallback={<FallbackEmblem variant={variant} />}>
          <Brand3DCanvas variant={variant} />
        </WebGLErrorBoundary>
      ) : (
        <FallbackEmblem variant={variant} />
      )}
    </div>
  );
}
