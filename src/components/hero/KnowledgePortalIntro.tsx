"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, FastForward, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BRAND } from "@/config/site";
import { BrandLogoMark } from "@/components/ui/BrandLogo";
import { WebGLErrorBoundary } from "@/components/three/WebGLErrorBoundary";

const INTRO_LOCAL_KEY = "suggestion_intro_completed_v1";
const INTRO_SESSION_KEY = "suggestion_intro_session_seen_v1";

const IntroPortalCanvas = dynamic(() => import("@/components/three/IntroPortalCanvas"), {
  ssr: false,
});

function emitIntroState(active: boolean, entering = false) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("suggestion:intro-state", { detail: { active, entering } })
  );
}

function clearPendingFlag() {
  if (typeof document === "undefined") return;
  delete document.documentElement.dataset.introPending;
}

function MobileIntroFallback() {
  return (
    <div aria-hidden="true" className="flex h-full w-full items-center justify-center">
      <motion.div
        animate={{ rotateY: [0, 18, -18, 0], scale: [0.94, 1.04, 0.98] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="relative flex h-44 w-44 items-center justify-center rounded-full border border-[#20D9FF]/45 bg-[#090D18]/85 shadow-[0_0_56px_rgba(32,217,255,0.22),0_0_40px_rgba(255,138,36,0.16)]"
      >
        <div className="absolute inset-4 rounded-full border border-dashed border-[#FF8A24]/55" />
        <BrandLogoMark className="h-20 w-20" />
      </motion.div>
    </div>
  );
}

/**
 * Cinematic first-visit opening sequence mounted ONLY on the homepage:
 * - Portaled to document.body so route-transition transforms never clip or shift it
 * - Single guarded initialization (StrictMode safe)
 * - Gates reveal & auto-exit timers on sceneReady + fonts (with slow-network failsafe)
 * - Stores every timer in refs so `entering=true` never cancels the close timer
 * - Locks body scroll while visible to prevent scroll jumping
 * - Coordinates with HeroCanvas via `suggestion:intro-state` to avoid dual WebGL stalls
 * - Sound: OFF by default (no autoplay audio)
 */
export function KnowledgePortalIntro() {
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<"hidden" | "full" | "short">("hidden");
  const [entering, setEntering] = useState(false);
  const [enable3D, setEnable3D] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const initializedRef = useRef(false);
  const finishedRef = useRef(false);
  const enterTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const shortTimerRef = useRef<number | null>(null);
  const failsafeTimerRef = useRef<number | null>(null);
  const prevOverflowRef = useRef<string>("");

  const clearAllTimers = useCallback(() => {
    if (enterTimerRef.current !== null) {
      window.clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (shortTimerRef.current !== null) {
      window.clearTimeout(shortTimerRef.current);
      shortTimerRef.current = null;
    }
    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
  }, []);

  const restoreScroll = useCallback(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = prevOverflowRef.current;
  }, []);

  const finishIntro = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearAllTimers();
    clearPendingFlag();
    restoreScroll();

    try {
      window.localStorage.setItem(INTRO_LOCAL_KEY, "1");
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Storage unavailable
    }

    emitIntroState(false, false);
    setEntering(false);
    setMode("hidden");
  }, [clearAllTimers, restoreScroll]);

  // Single guarded initialization (safe under React StrictMode double-effect)
  useEffect(() => {
    setMounted(true);
    if (initializedRef.current) return;
    initializedRef.current = true;

    const prefersReduced =
      typeof window !== "undefined" &&
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

    if (prefersReduced) {
      clearPendingFlag();
      emitIntroState(false, false);
      return;
    }

    try {
      // Never replay during internal route navigation in the same browser session
      if (window.sessionStorage.getItem(INTRO_SESSION_KEY) === "1") {
        clearPendingFlag();
        emitIntroState(false, false);
        return;
      }

      const completedBefore = window.localStorage.getItem(INTRO_LOCAL_KEY) === "1";
      // Keep the real 3D book-opening animation enabled on both desktop and mobile
      const shouldUse3D = !completedBefore;

      setEnable3D(shouldUse3D);
      setSceneReady(!shouldUse3D);
      setMode(completedBefore ? "short" : "full");

      // Remove pre-paint flash guard now that portal overlay owns the viewport
      window.requestAnimationFrame(() => clearPendingFlag());
    } catch {
      clearPendingFlag();
      emitIntroState(false, false);
    }
  }, []);

  // StrictMode-safe scroll lock & HeroCanvas coordination driven by active intro state
  useEffect(() => {
    if (mode === "hidden") return;
    if (document.body.style.overflow !== "hidden") {
      prevOverflowRef.current = document.body.style.overflow;
    }
    document.body.style.overflow = "hidden";
    emitIntroState(true, entering);

    return () => {
      document.body.style.overflow = prevOverflowRef.current;
    };
  }, [mode, entering]);

  // Wait for loaded webfonts (capped so a slow font CDN never blocks the intro)
  useEffect(() => {
    if (mode !== "full") return;
    let cancelled = false;
    const fontFallback = window.setTimeout(() => {
      if (!cancelled) setFontsReady(true);
    }, 1200);

    if (document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (!cancelled) setFontsReady(true);
        })
        .catch(() => {
          if (!cancelled) setFontsReady(true);
        });
    } else {
      setFontsReady(true);
    }

    return () => {
      cancelled = true;
      window.clearTimeout(fontFallback);
    };
  }, [mode]);

  // Slow-network failsafe so 3D chunk loading never leaves the overlay waiting forever
  useEffect(() => {
    if (mode !== "full" || sceneReady) return;
    failsafeTimerRef.current = window.setTimeout(() => {
      setSceneReady(true);
    }, 2400);
    return () => {
      if (failsafeTimerRef.current !== null) {
        window.clearTimeout(failsafeTimerRef.current);
        failsafeTimerRef.current = null;
      }
    };
  }, [mode, sceneReady]);

  // Content is revealed only once the scene (or fallback) AND fonts are ready
  const contentReady = mode === "full" && sceneReady && fontsReady;

  // Short repeat-visit auto-exit timer
  useEffect(() => {
    if (mode !== "short" || finishedRef.current) return;
    shortTimerRef.current = window.setTimeout(finishIntro, 950);
    return () => {
      if (shortTimerRef.current !== null) {
        window.clearTimeout(shortTimerRef.current);
        shortTimerRef.current = null;
      }
    };
  }, [mode, finishIntro]);

  // Full first-visit storyline timers — stored in refs so `entering` NEVER cancels closeTimer
  useEffect(() => {
    if (!contentReady || finishedRef.current) return;
    if (enterTimerRef.current !== null || closeTimerRef.current !== null) return;

    enterTimerRef.current = window.setTimeout(() => {
      emitIntroState(true, true);
      setEntering(true);
    }, 6900);

    closeTimerRef.current = window.setTimeout(() => {
      finishIntro();
    }, 7900);
  }, [contentReady, finishIntro]);

  // Escape key skips immediately at every stage
  useEffect(() => {
    if (mode === "hidden") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finishIntro();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, finishIntro]);

  // Guaranteed cleanup on unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
      restoreScroll();
      clearPendingFlag();
      emitIntroState(false, false);
    };
  }, [clearAllTimers, restoreScroll]);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleContextLost = useCallback(() => {
    setWebglFailed(true);
    setSceneReady(true);
  }, []);

  const handleExplore = useCallback(() => {
    if (finishedRef.current || entering) return;
    clearAllTimers();
    emitIntroState(true, true);
    setEntering(true);
    closeTimerRef.current = window.setTimeout(() => {
      finishIntro();
    }, 850);
  }, [clearAllTimers, entering, finishIntro]);

  const letters = BRAND.name.split("");

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {mode !== "hidden" && (
        <motion.div
          key="suggestionhub-intro-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="SuggestionHub — The Knowledge Portal Opening"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-between overflow-hidden bg-[#03050a]"
          style={{ height: "100dvh", width: "100vw" }}
        >
          {/* Emerging blue + orange ambient light */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_50%_at_50%_46%,rgba(32,217,255,0.16),rgba(255,138,36,0.1)_38%,rgba(152,117,255,0.08)_62%,transparent_82%)]"
          />

          {/* Top bar with visible Skip Intro button */}
          <div className="relative z-10 flex w-full items-center justify-between px-5 pt-5 sm:px-8">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#20D9FF]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#FFAA45]" /> {BRAND.signature}
            </span>
            <button
              type="button"
              onClick={finishIntro}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/25 bg-[#090D18]/85 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#F5F7FF] backdrop-blur-md transition-colors hover:border-[#FF8A24] hover:text-[#FFAA45]"
            >
              Skip Intro <FastForward className="h-3.5 w-3.5" />
            </button>
          </div>

          {mode === "short" ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 text-center"
            >
              <BrandLogoMark className="mb-4 h-16 w-16 drop-shadow-[0_0_24px_rgba(32,217,255,0.45)]" />
              <p className="bg-gradient-to-r from-[#FF8A24] via-[#FFC15A] to-[#20D9FF] bg-clip-text font-display text-3xl font-black tracking-[0.06em] text-transparent sm:text-5xl">
                {BRAND.name}
              </p>
              <p className="mt-2 font-mono text-xs uppercase tracking-[0.24em] text-[#20D9FF]">
                {BRAND.signature}
              </p>
            </motion.div>
          ) : (
            <>
              {/* Scene 1–2: Real 3D Knowledge Book Canvas */}
              <div className="relative h-[46vh] w-full max-w-4xl sm:h-[52vh]">
                {enable3D && !webglFailed ? (
                  <WebGLErrorBoundary fallback={<MobileIntroFallback />}>
                    <IntroPortalCanvas
                      entering={entering}
                      onReady={handleSceneReady}
                      onContextLost={handleContextLost}
                    />
                  </WebGLErrorBoundary>
                ) : (
                  <MobileIntroFallback />
                )}
              </div>

              {/* Scene 3–4: Letter reveal + Motto + Explore button (gated on contentReady) */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={
                  !contentReady
                    ? { opacity: 0, y: 18 }
                    : entering
                      ? { opacity: 0, y: -12 }
                      : { opacity: 1, y: 0 }
                }
                transition={{
                  duration: 0.5,
                  delay: !contentReady || entering ? 0 : 2.9,
                }}
                className="relative z-10 flex flex-col items-center px-4 pb-8 text-center sm:pb-12"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={
                    contentReady && !entering
                      ? { opacity: 1, scale: 1 }
                      : { opacity: 0, scale: 0.8 }
                  }
                  transition={{
                    duration: 0.45,
                    delay: contentReady && !entering ? 2.95 : 0,
                  }}
                  className="mb-3"
                >
                  <BrandLogoMark className="h-12 w-12 drop-shadow-[0_0_20px_rgba(255,138,36,0.4)] sm:h-14 sm:w-14" />
                </motion.div>

                <p
                  aria-label={BRAND.name}
                  className="font-display text-[clamp(1.7rem,7.2vw,3rem)] font-black leading-tight tracking-[0.04em] sm:tracking-[0.05em]"
                >
                  <motion.span
                    initial={{ opacity: 0, y: 10 }}
                    animate={
                      contentReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }
                    }
                    transition={{
                      duration: 0.45,
                      delay: contentReady ? 3.05 : 0,
                      ease: "easeOut",
                    }}
                    className="inline-block bg-gradient-to-r from-[#FF8A24] via-[#FFC15A] to-[#20D9FF] bg-clip-text text-transparent sm:hidden"
                  >
                    {BRAND.name}
                  </motion.span>
                  <span className="hidden bg-gradient-to-r from-[#FF8A24] via-[#FFC15A] to-[#20D9FF] bg-clip-text text-transparent sm:inline-flex">
                    {letters.map((char, idx) => (
                      <motion.span
                        key={`${char}-${idx}`}
                        initial={{ opacity: 0, y: 12 }}
                        animate={
                          contentReady
                            ? { opacity: 1, y: 0 }
                            : { opacity: 0, y: 12 }
                        }
                        transition={{
                          duration: 0.3,
                          delay: contentReady ? 3.1 + idx * 0.055 : 0,
                          ease: "easeOut",
                        }}
                      >
                        {char}
                      </motion.span>
                    ))}
                  </span>
                </p>

                <p className="mt-2 font-mono text-xs font-bold uppercase tracking-[0.24em] text-[#20D9FF]">
                  {BRAND.signature}
                </p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.22em] text-[#B8C3D9]">
                  {BRAND.footerMotto}
                </p>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: contentReady && !entering ? 1 : 0 }}
                  transition={{
                    delay: contentReady && !entering ? 4.4 : 0,
                    duration: 0.45,
                  }}
                  className="mt-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#FFAA45]"
                >
                  {BRAND.tagline}
                </motion.p>

                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 8 }}
                  animate={
                    contentReady && !entering
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 8 }
                  }
                  transition={{
                    delay: contentReady && !entering ? 4.7 : 0,
                    duration: 0.4,
                  }}
                  onClick={handleExplore}
                  className="exam-btn-orange mt-5 min-h-[48px] px-7 normal-case tracking-[0.06em]"
                >
                  Explore {BRAND.name} <ArrowRight className="h-4 w-4" />
                </motion.button>
              </motion.div>
            </>
          )}

          <div className="h-4" aria-hidden="true" />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
