"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";

/**
 * Lightweight GPU-accelerated CSS 3D perspective tilt wrapper.
 * Automatically stays flat on reduced-motion preferences and coarse/touch devices
 * so mobile scrolling and purchase taps are never blocked.
 */
export function TiltCard({
  children,
  className,
  maxTilt = 6,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const prefersReduced = usePrefersReducedMotion();
  const [transform, setTransform] = useState("perspective(1000px) rotateX(0deg) rotateY(0deg)");

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * maxTilt;
    const ry = (x - 0.5) * maxTilt;
    setTransform(`perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`);
  };

  const reset = () => {
    setTransform("perspective(1000px) rotateX(0deg) rotateY(0deg)");
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={reset}
      style={{ transform }}
      className={cn(
        "card-3d-tilt transition-transform duration-300 ease-out",
        className
      )}
    >
      {children}
    </div>
  );
}
