"use client";

import {
  AlertCircle,
  MessageSquarePlus,
  Radio,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { REVIEWS_CONFIG } from "@/config/site";
import { fetchApprovedReviews } from "@/lib/reviews-api";
import type { ApprovedStudentReview } from "@/types/review";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { ReviewSubmissionModal } from "@/components/reviews/ReviewSubmissionModal";

function MarqueeRow({
  items,
  direction,
  rowKey,
}: {
  items: readonly ApprovedStudentReview[];
  direction: "ltr" | "rtl";
  rowKey: string;
}) {
  if (items.length === 0) return null;
  const animClass = direction === "ltr" ? "review-marquee-ltr" : "review-marquee-rtl";

  return (
    <div className="group relative flex overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-[#03050a] to-transparent sm:w-16"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-[#03050a] to-transparent sm:w-16"
      />

      {/* Seamless loop track: primary unique items + exactly ONE aria-hidden clone half */}
      <div
        className={`${animClass} flex w-max group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]`}
      >
        <div className="flex min-w-full shrink-0 items-stretch justify-around gap-4 px-2 sm:min-w-[100vw] sm:gap-5 sm:px-5">
          {items.map((review, idx) => (
            <ReviewCard key={`${rowKey}-a-${review.name}-${idx}`} review={review} />
          ))}
        </div>
        <div
          aria-hidden="true"
          className="flex min-w-full shrink-0 items-stretch justify-around gap-4 px-2 sm:min-w-[100vw] sm:gap-5 sm:px-5"
        >
          {items.map((review, idx) => (
            <ReviewCard key={`${rowKey}-b-${review.name}-${idx}`} review={review} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function StudentReviewsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [liveReviews, setLiveReviews] = useState<ApprovedStudentReview[]>([]);
  const [liveStatus, setLiveStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const isFetchingRef = useRef(false);
  const hasLoadedOnceRef = useRef(false);

  const loadLiveReviews = useCallback(async (opts?: { silent?: boolean }) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    const showLoadingSkeleton = !opts?.silent && !hasLoadedOnceRef.current;
    if (showLoadingSkeleton) {
      setLiveStatus("loading");
    }
    setErrorMessage("");

    try {
      const result = await fetchApprovedReviews();
      if (result.ok) {
        setLiveReviews(result.reviews);
        setLiveStatus("ready");
        hasLoadedOnceRef.current = true;
      } else if (!opts?.silent || !hasLoadedOnceRef.current) {
        setLiveReviews([]);
        setErrorMessage(result.message);
        setLiveStatus("error");
      }
    } finally {
      isFetchingRef.current = false;
    }
  }, []);

  // Initial fetch + periodic auto-refresh + focus/visibility refresh
  useEffect(() => {
    void loadLiveReviews();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadLiveReviews({ silent: true });
      }
    }, REVIEWS_CONFIG.refreshIntervalMs);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void loadLiveReviews({ silent: true });
      }
    };
    const handleFocus = () => {
      void loadLiveReviews({ silent: true });
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadLiveReviews]);

  // Refresh when visitor scrolls into the reviews section
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void loadLiveReviews({ silent: true });
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadLiveReviews]);

  // Split unique approved reviews across two opposite-scrolling rows without duplicating records
  const rowOneItems = liveReviews.filter((_, idx) => idx % 2 === 0);
  const rowTwoItems = liveReviews.filter((_, idx) => idx % 2 === 1);
  const shouldUseMarquee = liveReviews.length >= 3;

  return (
    <section
      ref={sectionRef}
      id="student-reviews"
      aria-labelledby="student-reviews-heading"
      className="relative overflow-hidden py-4"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-neon/40 bg-cyan-neon/10 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#20D9FF]">
              <Radio className="h-3.5 w-3.5" /> Verified Feedback
            </span>

            <div>
              <h2
                id="student-reviews-heading"
                className="type-h2 font-display font-extrabold uppercase tracking-wide text-[#F5F7FF]"
              >
                STUDENT{" "}
                <span className="bg-gradient-to-r from-[#20D9FF] via-[#9875FF] to-[#FFAA45] bg-clip-text text-transparent">
                  VOICES
                </span>
              </h2>
              <p className="type-lead mt-1.5 text-[#B8C3D9]">
                Real feedback from students using SuggestionHub.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="exam-btn-orange min-h-[46px] w-full shrink-0 px-6 text-xs sm:w-auto"
          >
            <MessageSquarePlus className="h-4 w-4" /> Write a Review
          </button>
        </div>

        {/* Loading State */}
        {liveStatus === "loading" && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-40 animate-pulse rounded-2xl border border-white/10 bg-navy-950/75 p-5"
              >
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl bg-white/10" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-28 rounded bg-white/10" />
                    <div className="h-2.5 w-20 rounded bg-white/10" />
                  </div>
                </div>
                <div className="mt-5 h-3 w-full rounded bg-white/10" />
                <div className="mt-2 h-3 w-4/5 rounded bg-white/10" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {liveStatus === "error" && (
          <div
            role="alert"
            className="mt-8 flex flex-col items-center justify-center gap-4 rounded-3xl border border-amber-400/30 bg-amber-500/10 px-5 py-10 text-center sm:px-6"
          >
            <AlertCircle className="h-8 w-8 text-amber-300" />
            <p className="max-w-md text-sm text-amber-100">{errorMessage}</p>
            <button
              type="button"
              onClick={() => void loadLiveReviews()}
              className="cyber-btn-secondary min-h-[42px] px-5 text-xs"
            >
              <RefreshCw className="h-4 w-4" /> Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {liveStatus === "ready" && liveReviews.length === 0 && (
          <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-cyan-neon/25 bg-gradient-to-br from-[#071327]/90 via-[#090D18]/95 to-[#100d24]/90 px-5 py-12 text-center shadow-glass sm:px-6 sm:py-14">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-neon/35 bg-cyan-neon/10 text-cyan-neon">
              <Sparkles className="h-7 w-7" />
            </div>
            <p className="mt-4 max-w-lg font-display text-lg font-bold tracking-wide text-[#F5F7FF] sm:text-xl">
              No student reviews yet. Be the first to share your experience!
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#B8C3D9]">
              Verified student feedback appears here after review by our team.
            </p>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="cyber-btn-primary mt-6 min-h-[46px] w-full max-w-xs px-7 text-xs sm:w-auto"
            >
              <MessageSquarePlus className="h-4 w-4" /> Write a Review
            </button>
          </div>
        )}
      </div>

      {/* Static balanced layout when 1–2 unique approved reviews exist (zero cloning/repetition) */}
      {liveStatus === "ready" && liveReviews.length > 0 && !shouldUseMarquee && (
        <div className="mx-auto mt-8 flex max-w-7xl flex-wrap justify-center gap-4 px-4 sm:gap-5 sm:px-6 lg:px-8">
          {liveReviews.map((review, idx) => (
            <ReviewCard
              key={`static-live-${review.name}-${idx}`}
              review={review}
            />
          ))}
        </div>
      )}

      {/* Dual opposite-direction seamless marquee rows when 3+ unique approved reviews exist */}
      {liveStatus === "ready" && liveReviews.length > 0 && shouldUseMarquee && (
        <div className="mt-8 space-y-4 overflow-x-clip sm:space-y-5">
          <MarqueeRow items={rowOneItems} direction="ltr" rowKey="r1-live" />
          {rowTwoItems.length > 0 && (
            <MarqueeRow items={rowTwoItems} direction="rtl" rowKey="r2-live" />
          )}
        </div>
      )}

      {/* Native Website Review Submission Modal */}
      <ReviewSubmissionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </section>
  );
}
