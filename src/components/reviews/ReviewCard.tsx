"use client";

import { Star } from "lucide-react";
import type { ApprovedStudentReview } from "@/types/review";
import { StudentAvatar3D } from "@/components/reviews/StudentAvatar3D";

export function ReviewCard({ review }: { review: ApprovedStudentReview }) {
  const starValues = [1, 2, 3, 4, 5];

  return (
    <article
      className="flex w-[272px] max-w-[calc(100vw-2rem)] shrink-0 flex-col justify-between gap-4 rounded-2xl border border-cyan-neon/25 bg-gradient-to-br from-[#0c162f]/95 via-[#090D18]/95 to-[#0d0c24]/95 p-4 shadow-[0_14px_34px_rgba(0,0,0,0.5)] backdrop-blur-md transition-colors duration-200 hover:border-cyan-neon/55 sm:w-[335px] sm:p-5"
    >
      <div className="space-y-3">
        {/* Header: 3D Cartoon Avatar + Full Student Meta */}
        <div className="flex min-w-0 items-center gap-3">
          <StudentAvatar3D avatarId={review.avatarId} className="h-11 w-11 sm:h-12 sm:w-12" />
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-display text-sm font-bold tracking-wide text-[#F5F7FF]">
              {review.name}
            </h3>
            <p className="truncate font-mono text-[11px] uppercase tracking-wider text-[#20D9FF]">
              {review.department} • {review.semester.replace(/\s*semester$/i, "")} Sem
            </p>
          </div>
        </div>

        {/* Star Rating */}
        <div
          className="flex items-center gap-1"
          aria-label={`Rated ${review.rating} out of 5 stars`}
        >
          {starValues.map((val) => {
            const filled = val <= review.rating;
            return (
              <Star
                key={val}
                className={
                  filled
                    ? "h-4 w-4 fill-[#FFAA45] text-[#FFAA45]"
                    : "h-4 w-4 text-slate-600"
                }
              />
            );
          })}
          <span className="ml-1.5 font-mono text-[11px] font-bold text-[#FFAA45]">
            {review.rating}.0/5
          </span>
        </div>

        {/* Review Text */}
        <p className="break-words text-sm leading-relaxed text-[#E2E8F0]">
          &ldquo;{review.review}&rdquo;
        </p>
      </div>
    </article>
  );
}
