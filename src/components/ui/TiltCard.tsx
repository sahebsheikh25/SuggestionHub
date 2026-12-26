"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";

/**
 * Lightweight GPU-accelerated CSS 3D perspective tilt wrapper.
 * Only applies inline transforms while actively hovered on non-touch desktop
 * devices so mobile scrolling, taps, and text sharpness are never degraded.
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
  const [transform, setTransform] = useState<string | null>(null);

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
    setTransform(null);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={reset}
      style={transform ? { transform } : undefined}
      className={cn(
        transform && "card-3d-tilt",
        "transition-transform duration-300 ease-out",
        className
      )}
    >
      {children}
    </div>
  );
}
