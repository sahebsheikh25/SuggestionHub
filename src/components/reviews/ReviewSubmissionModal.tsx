"use client";

import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Send,
  Star,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  REVIEW_DEPARTMENTS,
  REVIEW_LIMITS,
  REVIEW_SEMESTERS,
  generateReviewSubmissionId,
  submitStudentReview,
  validateReviewSubmission,
} from "@/lib/reviews-api";
import { ReviewSelectDropdown } from "@/components/reviews/ReviewSelectDropdown";
import type {
  ReviewSubmissionValidationResult,
} from "@/types/review";

const DEPARTMENT_OPTIONS = REVIEW_DEPARTMENTS.map((dept) => ({
  value: dept,
  label: dept,
}));

const SEMESTER_OPTIONS = REVIEW_SEMESTERS.map((sem) => ({
  value: sem,
  label: sem,
}));

interface ReviewSubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const INITIAL_ERRORS: ReviewSubmissionValidationResult["errors"] = {};

export function ReviewSubmissionModal({
  isOpen,
  onClose,
}: ReviewSubmissionModalProps) {
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [review, setReview] = useState("");
  const [orderReference, setOrderReference] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot

  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");

  const submittingRef = useRef(false);
  const submissionIdRef = useRef<string>("");
  const firstInputRef = useRef<HTMLInputElement | null>(null);

  // Initialize a fresh idempotency ID whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    submissionIdRef.current = generateReviewSubmissionId();
    const timer = window.setTimeout(() => {
      firstInputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  // Lock body scroll and close on Escape while modal is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submittingRef.current) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resetForm = () => {
    setName("");
    setDepartment("");
    setSemester("");
    setRating(5);
    setHoverRating(0);
    setReview("");
    setOrderReference("");
    setConsent(false);
    setWebsite("");
    setErrors(INITIAL_ERRORS);
    setSubmitError("");
    setSubmitSuccess("");
    submissionIdRef.current = generateReviewSubmissionId();
  };

  const handleClose = () => {
    if (submittingRef.current) return;
    if (submitSuccess) {
      resetForm();
    } else {
      setSubmitError("");
    }
    onClose();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;

    setSubmitError("");

    const candidate = {
      name,
      department,
      semester,
      rating,
      review,
      orderReference,
      consent,
      website,
      submissionId: submissionIdRef.current || generateReviewSubmissionId(),
    };

    const validation = validateReviewSubmission(candidate);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors(INITIAL_ERRORS);
    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const result = await submitStudentReview(candidate);
      if (result.ok) {
        setSubmitSuccess(result.message);
        submissionIdRef.current = generateReviewSubmissionId();
      } else {
        setSubmitError(result.message);
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const displayedRating = hoverRating || rating;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#02040a]/85 p-3 backdrop-blur-md sm:p-6"
      style={{
        paddingTop: "max(env(safe-area-inset-top), 0.75rem)",
        paddingBottom: "max(env(safe-area-inset-bottom), 0.75rem)",
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div className="relative max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-3xl border border-cyan-neon/35 bg-gradient-to-br from-[#0b142d] via-[#070d1c] to-[#120d26] p-4 shadow-[0_24px_80px_rgba(0,0,0,0.75)] sm:p-7">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#20D9FF]">
              Student Feedback
            </p>
            <h3
              id="review-modal-title"
              className="mt-1 font-display text-xl font-extrabold tracking-wide text-[#F5F7FF] sm:text-2xl"
            >
              Write a Review
            </h3>
            <p className="mt-1 text-sm text-[#B8C3D9]">
              Share your experience with SuggestionHub. Reviews are published after
              admin verification.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            aria-label="Close review form"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-300 transition-colors hover:border-cyan-neon/50 hover:text-white disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Success View */}
        {submitSuccess ? (
          <div className="mt-6 flex flex-col items-center rounded-2xl border border-emerald-400/35 bg-emerald-500/10 px-5 py-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h4 className="mt-4 font-display text-lg font-bold text-[#F5F7FF]">
              Thank You for Your Review
            </h4>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-emerald-100">
              {submitSuccess}
            </p>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#B8C3D9]">
              Once verified and approved by our team, your review will appear
              automatically in the Student Voices section.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="cyber-btn-primary mt-6 min-h-[44px] px-7 text-xs"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {/* Hidden honeypot anti-spam field */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="review-website">Website</label>
              <input
                id="review-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-400/40 bg-rose-500/10 px-3.5 py-3 text-xs leading-relaxed text-rose-100"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Student Full Name */}
            <div>
              <label
                htmlFor="review-name"
                className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-[#E2E8F0]"
              >
                Student Full Name <span className="text-[#FFAA45]">*</span>
              </label>
              <input
                ref={firstInputRef}
                id="review-name"
                type="text"
                maxLength={REVIEW_LIMITS.nameMax}
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                disabled={isSubmitting}
                className="cyber-input text-sm"
                required
              />
              {errors.name && (
                <p className="mt-1 text-xs text-rose-300">{errors.name}</p>
              )}
            </div>

            {/* Department & Semester — Custom accessible dropdowns with separate selectable rows */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ReviewSelectDropdown
                id="review-department"
                label="Department"
                placeholder="Select department"
                options={DEPARTMENT_OPTIONS}
                value={department}
                onChange={(val) => {
                  setDepartment(val);
                  if (errors.department) {
                    setErrors((prev) => ({ ...prev, department: undefined }));
                  }
                }}
                disabled={isSubmitting}
                error={errors.department}
                required
              />

              <ReviewSelectDropdown
                id="review-semester"
                label="Semester"
                placeholder="Select semester"
                options={SEMESTER_OPTIONS}
                value={semester}
                onChange={(val) => {
                  setSemester(val);
                  if (errors.semester) {
                    setErrors((prev) => ({ ...prev, semester: undefined }));
                  }
                }}
                disabled={isSubmitting}
                error={errors.semester}
                required
              />
            </div>

            {/* Overall Rating */}
            <div>
              <span className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-[#E2E8F0]">
                Overall Rating <span className="text-[#FFAA45]">*</span>
              </span>
              <div
                className="flex items-center gap-2"
                role="radiogroup"
                aria-label="Overall rating from 1 to 5 stars"
              >
                {[1, 2, 3, 4, 5].map((value) => {
                  const active = value <= displayedRating;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={rating === value}
                      aria-label={`${value} star${value === 1 ? "" : "s"}`}
                      disabled={isSubmitting}
                      onMouseEnter={() => setHoverRating(value)}
                      onMouseLeave={() => setHoverRating(0)}
                      onFocus={() => setHoverRating(value)}
                      onBlur={() => setHoverRating(0)}
                      onClick={() => {
                        setRating(value);
                        if (errors.rating) setErrors((prev) => ({ ...prev, rating: undefined }));
                      }}
                      className="flex h-10 w-10 touch-manipulation items-center justify-center rounded-xl border border-white/10 bg-[#050914]/90 transition-transform hover:scale-105 hover:border-[#FFAA45]/60 focus:outline-none focus:ring-2 focus:ring-[#FFAA45]/50 disabled:opacity-50"
                    >
                      <Star
                        className={
                          active
                            ? "h-5 w-5 fill-[#FFAA45] text-[#FFAA45]"
                            : "h-5 w-5 text-slate-600"
                        }
                      />
                    </button>
                  );
                })}
                <span className="ml-1 font-mono text-xs font-bold text-[#FFAA45]">
                  {rating}/5
                </span>
              </div>
              {errors.rating && (
                <p className="mt-1 text-xs text-rose-300">{errors.rating}</p>
              )}
            </div>

            {/* Written Review */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="review-text"
                  className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#E2E8F0]"
                >
                  Written Review <span className="text-[#FFAA45]">*</span>
                </label>
                <span className="font-mono text-[11px] text-[#94A3B8]">
                  {review.length}/{REVIEW_LIMITS.reviewMax}
                </span>
              </div>
              <textarea
                id="review-text"
                rows={4}
                maxLength={REVIEW_LIMITS.reviewMax}
                placeholder="How did SuggestionHub help with your exam preparation?"
                value={review}
                onChange={(e) => {
                  setReview(e.target.value);
                  if (errors.review) setErrors((prev) => ({ ...prev, review: undefined }));
                }}
                disabled={isSubmitting}
                className="cyber-input resize-y text-sm leading-relaxed"
                required
              />
              {errors.review && (
                <p className="mt-1 text-xs text-rose-300">{errors.review}</p>
              )}
            </div>

            {/* Order Reference (Optional & Private) */}
            <div>
              <label
                htmlFor="review-order-ref"
                className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-[#E2E8F0]"
              >
                Order Reference{" "}
                <span className="font-normal text-[#94A3B8]">(Optional — kept private)</span>
              </label>
              <input
                id="review-order-ref"
                type="text"
                maxLength={REVIEW_LIMITS.orderRefMax}
                placeholder="SUG-YYYYMMDD-XXXXXX"
                value={orderReference}
                onChange={(e) => {
                  setOrderReference(e.target.value);
                  if (errors.orderReference) {
                    setErrors((prev) => ({ ...prev, orderReference: undefined }));
                  }
                }}
                disabled={isSubmitting}
                className="cyber-input font-mono text-sm uppercase"
              />
              {errors.orderReference && (
                <p className="mt-1 text-xs text-rose-300">{errors.orderReference}</p>
              )}
            </div>

            {/* Consent Checkbox */}
            <div>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-[#050914]/70 p-3.5 text-xs leading-relaxed text-[#E2E8F0]">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    if (errors.consent) setErrors((prev) => ({ ...prev, consent: undefined }));
                  }}
                  disabled={isSubmitting}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-500 bg-transparent accent-[#20D9FF]"
                />
                <span>
                  I allow SuggestionHub to display my name and review publicly.{" "}
                  <span className="text-[#FFAA45]">*</span>
                </span>
              </label>
              {errors.consent && (
                <p className="mt-1 text-xs text-rose-300">{errors.consent}</p>
              )}
            </div>

            {/* Submit Actions */}
            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="cyber-btn-secondary min-h-[44px] px-5 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="exam-btn-orange min-h-[44px] px-7 text-xs"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" /> Submit Review
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
