"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowRight, ChevronDown, ShieldCheck } from "lucide-react";
import { BRAND } from "@/config/site";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { HeroFallbackVisual } from "@/components/three/HeroFallbackVisual";
import { WebGLErrorBoundary } from "@/components/three/WebGLErrorBoundary";

const HeroCanvas = dynamic(() => import("@/components/three/HeroCanvas"), {
  ssr: false,
  loading: () => <HeroFallbackVisual />,
});

export function HeroSection() {
  const rootRef = useRef<HTMLElement>(null);
  const prefersReduced = usePrefersReducedMotion();
  const [inView, setInView] = useState(true);
  const [introActive, setIntroActive] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  // Defer HeroCanvas WebGL context while full first-visit intro owns the GPU
  useEffect(() => {
    const pending =
      typeof document !== "undefined" &&
      document.documentElement.dataset.introPending === "1";
    let sessionSeen = false;
    try {
      sessionSeen = window.sessionStorage.getItem("suggestion_intro_session_seen_v1") === "1";
    } catch {
      sessionSeen = false;
    }
    const reduced = Boolean(
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    );
    const shouldDefer = pending || (window.location.pathname === "/" && !sessionSeen && !reduced);
    setIntroActive(shouldDefer);

    let lastEventAt = 0;
    const onIntroState = (event: Event) => {
      lastEventAt = Date.now();
      const detail = (event as CustomEvent<{ active?: boolean; entering?: boolean }>).detail;
      // Warm up HeroCanvas cleanly once the intro starts exiting (`entering: true`)
      setIntroActive(Boolean(detail?.active && !detail?.entering));
    };
    window.addEventListener("suggestion:intro-state", onIntroState);

    // Safety guard: never leave HeroCanvas stuck unmounted if an intro event is missed
    let safetyTimer: number | null = null;
    if (shouldDefer) {
      safetyTimer = window.setTimeout(() => {
        const hasDialog = Boolean(
          document.querySelector('[role="dialog"][aria-label*="Opening"]')
        );
        const stillPending = document.documentElement.dataset.introPending === "1";
        if (!hasDialog && !stillPending && lastEventAt === 0) {
          setIntroActive(false);
        }
      }, 1500);
    }

    return () => {
      window.removeEventListener("suggestion:intro-state", onIntroState);
      if (safetyTimer !== null) window.clearTimeout(safetyTimer);
    };
  }, []);

  // Pause rendering / release WebGL context only when scrolled well offscreen
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0, rootMargin: "250px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Reset lost-context fallback whenever HeroCanvas is unmounted & remounted
  useEffect(() => {
    if (!inView || introActive) {
      setContextLost(false);
    }
  }, [inView, introActive]);

  useEffect(() => {
    if (prefersReduced || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".hero-reveal", {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, rootRef);
    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <section
      ref={rootRef}
      className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden border-b border-[#FF8A24]/25 lg:min-h-[calc(100svh-5.5rem)]"
    >
      {/* Full-bleed VISIBLE 3D WebGL Canvas (z-0 inside isolated stacking context!) */}
      <div className="pointer-events-none absolute inset-0 z-0 h-full w-full">
        {/* Soft restrained orange, cyan, and violet ambient lighting */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_55%_48%_at_50%_46%,rgba(32,217,255,0.16),rgba(152,117,255,0.1)_44%,transparent_80%)]"
        />
        <div
          aria-hidden="true"
          className="absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-[#FF8A24]/15 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="absolute -right-20 bottom-1/4 h-72 w-72 rounded-full bg-[#20D9FF]/15 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-16 h-56 w-80 -translate-x-1/2 rounded-full bg-[#9875FF]/10 blur-[100px]"
        />

        {inView && !introActive && (
          <WebGLErrorBoundary fallback={<HeroFallbackVisual />}>
            <div className="relative h-full w-full">
              {contextLost && (
                <div className="absolute inset-0">
                  <HeroFallbackVisual />
                </div>
              )}
              <div className={contextLost ? "h-full w-full opacity-0" : "h-full w-full"}>
                <HeroCanvas
                  reducedMotion={prefersReduced}
                  onContextLost={() => setContextLost(true)}
                  onContextRestored={() => setContextLost(false)}
                />
              </div>
            </div>
          </WebGLErrorBoundary>
        )}

        {/* Subtle animated light streaks */}
        {!prefersReduced && (
          <div aria-hidden="true" className="absolute inset-0 overflow-hidden opacity-45">
            <div className="absolute left-[12%] top-[34%] h-px w-40 bg-gradient-to-r from-transparent via-[#FF8A24]/70 to-transparent blur-[0.5px] sm:w-56" />
            <div className="absolute right-[10%] top-[62%] h-px w-36 bg-gradient-to-r from-transparent via-[#20D9FF]/75 to-transparent blur-[0.5px] sm:w-52" />
          </div>
        )}

        {/* Gentle radial vignette keeping the giant 3D book crisp while boosting text contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(9,13,24,0.16)_0%,rgba(5,9,20,0.52)_68%,rgba(3,5,10,0.9)_100%)]"
        />
      </div>

      {/* Top spacer */}
      <div className="relative z-10 h-6 sm:h-10" aria-hidden="true" />

      {/* Centered art-directed text composition */}
      <div className="relative z-10 mx-auto max-w-4xl px-4 py-10 text-center sm:px-6">
        <div className="hero-reveal inline-flex items-center gap-2 rounded-full border border-[#FF8A24]/45 bg-[#090D18]/80 px-4 py-1.5 backdrop-blur-md">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#FFAA45]" />
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#F5F7FF]">
            Welcome to the{" "}
            <span className="bg-gradient-to-r from-[#FFAA45] to-[#20D9FF] bg-clip-text text-transparent">
              Knowledge Portal
            </span>
          </span>
        </div>

        {/* SuggestionHub title — single crisp gradient layer (no duplicate overlapping span) */}
        <h1 className="hero-reveal relative mt-5 font-display text-[clamp(1.95rem,1.35rem+3vw,3.9rem)] font-black leading-[1.18] tracking-[0.03em] sm:leading-[1.1] sm:tracking-[0.06em]">
          <span className="inline-block bg-gradient-to-r from-[#FF8A24] via-[#FFC15A] to-[#20D9FF] bg-clip-text text-transparent [filter:drop-shadow(0_3px_0_rgba(9,13,24,0.9))_drop-shadow(0_0_20px_rgba(255,138,36,0.28))_drop-shadow(0_0_26px_rgba(32,217,255,0.2))]">
            {BRAND.name}
          </span>
        </h1>

        {/* Tagline: bright white + orange-to-violet gradient highlight */}
        <p className="hero-reveal mt-3.5 font-display text-[clamp(1.02rem,0.9rem+0.6vw,1.42rem)] font-semibold leading-snug tracking-wide text-[#F5F7FF] [text-shadow:0_2px_14px_rgba(3,5,10,0.92)]">
          Your Academic Journey.{" "}
          <span className="bg-gradient-to-r from-[#FF8A24] via-[#FFC15A] to-[#9875FF] bg-clip-text font-bold text-transparent">
            One Smarter Destination.
          </span>
        </p>

        {/* Description: readable #C4CEE0 with cyan & orange key phrases */}
        <p className="hero-reveal mx-auto mt-4 max-w-2xl text-[clamp(0.95rem,0.9rem+0.25vw,1.1rem)] leading-relaxed text-[#C4CEE0] [text-shadow:0_2px_14px_rgba(3,5,10,0.95)]">
          Discover{" "}
          <span className="font-semibold text-[#20D9FF]">
            semester-wise academic suggestions
          </span>{" "}
          and{" "}
          <span className="font-semibold text-[#FFAA45]">
            exam-focused study resources
          </span>{" "}
          for your preparation.
        </p>

        {/* CTA Buttons preserving exact routes (/domains & /subjects) */}
        <div className="hero-reveal mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
          <Link
            href="/domains"
            className="group relative inline-flex min-h-[48px] w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#FF8A24] via-[#FFAA45] to-[#FFC15A] px-7 py-3 font-display text-xs font-extrabold uppercase tracking-[0.12em] text-[#090D18] shadow-[0_0_24px_rgba(255,138,36,0.34)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_32px_rgba(255,170,69,0.52)] active:scale-[0.98] sm:w-auto"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/35 transition-transform duration-700 ease-out group-hover:translate-x-[400%]"
            />
            <span className="relative flex items-center gap-2">
              Explore Domains <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </Link>

          <Link
            href="/subjects"
            className="group relative inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#20D9FF] via-[#9875FF] to-[#FF8A24]/80 p-[1.5px] shadow-[0_0_20px_rgba(32,217,255,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_28px_rgba(152,117,255,0.42)] active:scale-[0.98] sm:w-auto"
          >
            <span className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[10.5px] bg-[#090D18]/90 px-7 py-2.5 font-display text-xs font-bold uppercase tracking-[0.12em] text-[#F5F7FF] backdrop-blur-md transition-colors duration-300 group-hover:bg-[#0d1528]/90">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#20D9FF]/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[400%]"
              />
              <span className="relative">Browse Suggestions</span>
            </span>
          </Link>
        </div>

        {/* SN Security Branding */}
        <div className="hero-reveal mx-auto mt-8 flex max-w-md flex-col items-center gap-2 [text-shadow:0_2px_12px_rgba(3,5,10,0.95)]">
          <p className="font-mono text-xs uppercase tracking-[0.24em]">
            <span className="text-[#B8C3D9]">POWERED BY </span>
            <span className="bg-gradient-to-r from-[#20D9FF] via-[#FFC15A] to-[#FF8A24] bg-clip-text font-bold text-transparent">
              SN SECURITY
            </span>
          </p>

          {/* Subtle glowing separator line */}
          <div
            aria-hidden="true"
            className="h-px w-48 bg-gradient-to-r from-transparent via-[#FF8A24]/80 to-transparent shadow-[0_0_10px_rgba(255,138,36,0.45)] sm:w-60"
          />

          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-mono text-[11px] font-semibold uppercase tracking-[0.22em]">
            <span className="text-[#20D9FF]">SECURE</span>
            <span className="text-[#B8C3D9]">•</span>
            <span className="text-[#F5F7FF]">LEARN</span>
            <span className="text-[#B8C3D9]">•</span>
            <span className="text-[#FFAA45]">BUILD</span>
            <span className="text-[#B8C3D9]">•</span>
            <span className="text-[#F5F7FF]">GROW</span>
          </p>
        </div>
      </div>

      {/* Scroll indicator (clears fixed mobile bottom nav on <1024px) */}
      <div className="relative z-10 flex justify-center pb-24 lg:pb-8">
        <a
          href="#explore-domain"
          aria-label="Scroll to Explore Your Domain"
          className="inline-flex flex-col items-center gap-1 font-mono text-[11px] uppercase tracking-[0.22em] text-[#C4CEE0] transition-colors hover:text-[#FFAA45]"
        >
          <span>Scroll</span>
          <ChevronDown className="h-4 w-4 animate-bounce text-[#20D9FF]" />
        </a>
      </div>
    </section>
  );
}
