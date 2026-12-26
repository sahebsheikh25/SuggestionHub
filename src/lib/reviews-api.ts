import type {
  ApprovedStudentReview,
  ReviewDepartment,
  ReviewSemester,
  ReviewSubmissionValidationResult,
  ReviewSubmitResult,
  ReviewsFetchResult,
  StudentReviewSubmissionInput,
} from "@/types/review";

export const REVIEWS_API_URL =
  "https://script.google.com/macros/s/AKfycbzilo0gWcC2UwRSAr2wd1oF3bxdMoHEBD6rkebgepBj6dwYrQCTxe0-5t5YywVWZhMicw/exec";

/** Same-origin Vercel serverless proxy route (eliminates browser CORS & redirect issues). */
export const REVIEWS_PROXY_URL = "/api/reviews";

export const REVIEW_DEPARTMENTS: readonly ReviewDepartment[] = [
  "CSE",
  "CSE-AI",
  "CSE-CS",
] as const;

export const REVIEW_SEMESTERS: readonly ReviewSemester[] = [
  "1st Semester",
  "2nd Semester",
  "3rd Semester",
  "4th Semester",
  "5th Semester",
  "6th Semester",
  "7th Semester",
  "8th Semester",
] as const;

const SEMESTER_LOOKUP: Record<string, ReviewSemester> = {
  "1": "1st Semester",
  "1st": "1st Semester",
  "1st sem": "1st Semester",
  "1st semester": "1st Semester",
  "2": "2nd Semester",
  "2nd": "2nd Semester",
  "2nd sem": "2nd Semester",
  "2nd semester": "2nd Semester",
  "3": "3rd Semester",
  "3rd": "3rd Semester",
  "3rd sem": "3rd Semester",
  "3rd semester": "3rd Semester",
  "4": "4th Semester",
  "4th": "4th Semester",
  "4th sem": "4th Semester",
  "4th semester": "4th Semester",
  "5": "5th Semester",
  "5th": "5th Semester",
  "5th sem": "5th Semester",
  "5th semester": "5th Semester",
  "6": "6th Semester",
  "6th": "6th Semester",
  "6th sem": "6th Semester",
  "6th semester": "6th Semester",
  "7": "7th Semester",
  "7th": "7th Semester",
  "7th sem": "7th Semester",
  "7th semester": "7th Semester",
  "8": "8th Semester",
  "8th": "8th Semester",
  "8th sem": "8th Semester",
  "8th semester": "8th Semester",
};

/**
 * Normalize valid semester selections (case/whitespace/short-form tolerant)
 * into the single canonical format: "1st Semester" .. "8th Semester".
 * Returns null for invalid values (never bypasses validation).
 */
export function normalizeSemester(raw: unknown): ReviewSemester | null {
  if (typeof raw !== "string") return null;
  const key = raw.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  return SEMESTER_LOOKUP[key] ?? null;
}

export const REVIEW_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  reviewMin: 10,
  reviewMax: 600,
  orderRefMax: 40,
} as const;

const VALID_AVATARS = [
  "avatar-01",
  "avatar-02",
  "avatar-03",
  "avatar-04",
  "avatar-05",
  "avatar-06",
  "avatar-07",
  "avatar-08",
] as const;

const ORDER_REF_SAFE_REGEX = /^[A-Za-z0-9-]+$/;

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, maxLen);
}

function normalizeAvatarId(raw: unknown, fallbackIndex: number): string {
  if (typeof raw === "string") {
    const cleaned = raw.trim().toLowerCase();
    if ((VALID_AVATARS as readonly string[]).includes(cleaned)) {
      return cleaned;
    }
    const match = cleaned.match(/(\d{1,2})/);
    if (match) {
      const idx = (Number(match[1]) - 1 + VALID_AVATARS.length) % VALID_AVATARS.length;
      if (Number.isFinite(idx) && idx >= 0) return VALID_AVATARS[idx];
    }
  }
  return VALID_AVATARS[fallbackIndex % VALID_AVATARS.length];
}

function isConsentAllowed(raw: unknown): boolean {
  if (raw === true) return true;
  if (typeof raw !== "string") return false;
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) return false;
  return (
    cleaned === "yes" ||
    cleaned === "true" ||
    cleaned === "allowed" ||
    cleaned.startsWith("yes") ||
    cleaned.includes("i allow") ||
    cleaned.includes("agree")
  );
}

/**
 * Strictly parse & allowlist approved student reviews from the public GET API.
 * - Rejects non-array payloads.
 * - Strips any unexpected private fields (never returns email, phone, orderRef, consent, adminNotes).
 * - Defense-in-depth: skips any record whose status is not Approved (when status is present)
 *   or whose consent field explicitly declines public display.
 */
export function parseApprovedReviews(raw: unknown): ApprovedStudentReview[] | null {
  if (!Array.isArray(raw)) return null;

  const reviews: ApprovedStudentReview[] = [];
  const seenKeys = new Set<string>();

  for (let i = 0; i < raw.length; i++) {
    const entry = raw[i];
    if (!entry || typeof entry !== "object") continue;

    const record = entry as Record<string, unknown>;

    // Defense-in-depth: never display Pending/Rejected reviews even if a status field is ever returned
    if (typeof record.status === "string" && record.status.trim() !== "") {
      if (record.status.trim().toLowerCase() !== "approved") continue;
    }
    if (typeof record.approvalStatus === "string" && record.approvalStatus.trim() !== "") {
      if (record.approvalStatus.trim().toLowerCase() !== "approved") continue;
    }
    if ("consent" in record && record.consent !== undefined && !isConsentAllowed(record.consent)) {
      continue;
    }

    const name = sanitizeText(record.name, REVIEW_LIMITS.nameMax);
    const review = sanitizeText(record.review, REVIEW_LIMITS.reviewMax);
    if (!name || !review) continue;

    const department = sanitizeText(record.department, 40) || "B.Tech";
    const semester = sanitizeText(record.semester, 20) || "Student";
    const rawRating = Number(record.rating);
    const rating = Number.isFinite(rawRating)
      ? Math.max(1, Math.min(5, Math.round(rawRating)))
      : 5;

    // Deduplicate identical rows returned by the API
    const dedupeKey = `${name.toLowerCase()}|${department.toLowerCase()}|${semester.toLowerCase()}|${review.toLowerCase()}`;
    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);

    reviews.push({
      name,
      department,
      semester,
      rating,
      review,
      avatarId: normalizeAvatarId(record.avatarId, i),
    });
  }

  return reviews;
}

export function validateReviewSubmission(
  input: StudentReviewSubmissionInput
): ReviewSubmissionValidationResult {
  const errors: ReviewSubmissionValidationResult["errors"] = {};

  const name = sanitizeText(input.name, REVIEW_LIMITS.nameMax + 5);
  if (name.length < REVIEW_LIMITS.nameMin) {
    errors.name = "Please enter your full name (at least 2 characters).";
  } else if (name.length > REVIEW_LIMITS.nameMax) {
    errors.name = `Name must be ${REVIEW_LIMITS.nameMax} characters or fewer.`;
  }

  if (!(REVIEW_DEPARTMENTS as readonly string[]).includes(input.department)) {
    errors.department = "Please select your department (CSE, CSE-AI, or CSE-CS).";
  }

  const normalizedSemester = normalizeSemester(input.semester);
  if (!normalizedSemester) {
    const devDetail =
      process.env.NODE_ENV !== "production"
        ? ` (received: ${JSON.stringify(input.semester)})`
        : "";
    errors.semester = `Please select a valid semester (1st–8th Semester).${devDetail}`;
  }

  const rating = Number(input.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = "Please select a rating from 1 to 5 stars.";
  }

  const review = sanitizeText(input.review, REVIEW_LIMITS.reviewMax + 5);
  if (review.length < REVIEW_LIMITS.reviewMin) {
    errors.review = `Please write at least ${REVIEW_LIMITS.reviewMin} characters about your experience.`;
  } else if (review.length > REVIEW_LIMITS.reviewMax) {
    errors.review = `Review must be ${REVIEW_LIMITS.reviewMax} characters or fewer.`;
  }

  const orderRef = sanitizeText(input.orderReference || "", REVIEW_LIMITS.orderRefMax + 5);
  if (orderRef) {
    if (orderRef.length > REVIEW_LIMITS.orderRefMax || !ORDER_REF_SAFE_REGEX.test(orderRef)) {
      errors.orderReference =
        "Order reference may only contain letters, numbers, and hyphens.";
    }
  }

  if (input.consent !== true) {
    errors.consent =
      "Please confirm permission to display your name and review publicly.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateReviewSubmissionId(): string {
  const rand = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `REV-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

export async function fetchApprovedReviews(
  endpointUrl: string = REVIEWS_PROXY_URL
): Promise<ReviewsFetchResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12_000);

  try {
    // Append cache-busting timestamp so newly approved reviews appear immediately
    const separator = endpointUrl.includes("?") ? "&" : "?";
    const freshUrl = `${endpointUrl}${separator}_ts=${Date.now()}`;

    const response = await fetch(freshUrl, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        reason: "NETWORK_ERROR",
        message: "Unable to load student reviews right now. Please try again shortly.",
      };
    }

    let json: unknown;
    try {
      json = await response.json();
    } catch {
      return {
        ok: false,
        reason: "INVALID_RESPONSE",
        message: "Received an invalid response while loading reviews.",
      };
    }

    const parsed = parseApprovedReviews(json);
    if (!parsed) {
      return {
        ok: false,
        reason: "INVALID_RESPONSE",
        message: "Received an unexpected format while loading reviews.",
      };
    }

    return { ok: true, reviews: parsed };
  } catch {
    return {
      ok: false,
      reason: "NETWORK_ERROR",
      message: "Could not reach the reviews service. Please check your connection.",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Submit a student review directly to the existing Apps Script Web App (`doPost`).
 *
 * Uses `Content-Type: text/plain;charset=utf-8` intentionally so browsers treat this as
 * a CORS "simple request" without firing an OPTIONS preflight (Google Apps Script Web Apps
 * do not respond to OPTIONS requests).
 *
 * STRICT HONESTY:
 * - Never sends privileged fields (approvalStatus, adminNotes, avatarId, timestamp).
 * - Never fakes success if Apps Script returns HTML (e.g. doPost not yet deployed),
 *   a non-2xx status, invalid JSON, or `ok: false`.
 */
export async function submitStudentReview(
  input: StudentReviewSubmissionInput,
  endpointUrl: string = REVIEWS_PROXY_URL
): Promise<ReviewSubmitResult> {
  const validation = validateReviewSubmission(input);
  if (!validation.isValid) {
    const firstError = Object.values(validation.errors)[0] || "Please check all required fields.";
    return {
      ok: false,
      reason: "VALIDATION_ERROR",
      message: firstError,
    };
  }

  const normalizedSemester = normalizeSemester(input.semester);
  if (!normalizedSemester) {
    const devDetail =
      process.env.NODE_ENV !== "production"
        ? ` (received: ${JSON.stringify(input.semester)})`
        : "";
    return {
      ok: false,
      reason: "VALIDATION_ERROR",
      message: `Please select a valid semester (1st–8th Semester).${devDetail}`,
    };
  }

  // Strictly allowlist outbound fields — NEVER send approvalStatus, adminNotes, or avatarId
  const payload = {
    action: "submit_review",
    name: sanitizeText(input.name, REVIEW_LIMITS.nameMax),
    department: input.department,
    semester: normalizedSemester,
    rating: Number(input.rating),
    review: sanitizeText(input.review, REVIEW_LIMITS.reviewMax),
    orderReference: sanitizeText(input.orderReference || "", REVIEW_LIMITS.orderRefMax).toUpperCase(),
    consent: true,
    website: typeof input.website === "string" ? input.website.trim() : "",
    submissionId:
      typeof input.submissionId === "string" && input.submissionId.trim()
        ? input.submissionId.trim().slice(0, 64)
        : generateReviewSubmissionId(),
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15_000);

  try {
    const isSameOriginProxy = endpointUrl.startsWith("/");
    const response = await fetch(endpointUrl, {
      method: "POST",
      headers: {
        "Content-Type": isSameOriginProxy
          ? "application/json"
          : "text/plain;charset=utf-8",
      },
      body: JSON.stringify(payload),
      redirect: "follow",
      cache: "no-store",
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") || "";
    const rawText = await response.text();

    let json: Record<string, unknown> | null = null;
    try {
      const parsed: unknown = JSON.parse(rawText);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        json = parsed as Record<string, unknown>;
      }
    } catch {
      json = null;
    }

    // Apps Script returns HTML (200 OK) when `doPost` is missing or not redeployed yet
    if (!json || (!contentType.includes("json") && rawText.trim().startsWith("<"))) {
      const missingDoPost = /Script function not found:\s*doPost/i.test(rawText);
      return {
        ok: false,
        reason: "INVALID_RESPONSE",
        message: missingDoPost
          ? "Review submission handler (doPost) is not deployed on the backend yet. Please deploy the updated Google Apps Script version."
          : "Review submission service returned an unexpected response. Please try again shortly.",
      };
    }

    if (response.ok && (json.ok === true || json.success === true)) {
      return {
        ok: true,
        message:
          "Your review has been submitted successfully and is awaiting verification.",
      };
    }

    const errorCode = typeof json.error === "string" ? json.error : "";
    const serverMessage =
      typeof json.message === "string" && json.message.trim()
        ? json.message.trim().slice(0, 240)
        : "Your review could not be accepted. Please check your details and try again.";

    if (errorCode === "DUPLICATE_SUBMISSION") {
      return { ok: false, reason: "DUPLICATE_SUBMISSION", message: serverMessage };
    }
    if (errorCode === "RATE_LIMITED") {
      return { ok: false, reason: "RATE_LIMITED", message: serverMessage };
    }
    if (errorCode === "VALIDATION_ERROR") {
      return { ok: false, reason: "VALIDATION_ERROR", message: serverMessage };
    }

    return { ok: false, reason: "SERVICE_UNAVAILABLE", message: serverMessage };
  } catch {
    return {
      ok: false,
      reason: "NETWORK_ERROR",
      message: "Could not submit your review. Please check your internet connection and try again.",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
