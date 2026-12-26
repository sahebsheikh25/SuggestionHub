import { NextResponse } from "next/server";
import {
  REVIEWS_API_URL,
  REVIEW_LIMITS,
  normalizeSemester,
  parseApprovedReviews,
  validateReviewSubmission,
} from "@/lib/reviews-api";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Server-side Apps Script Web App URL.
 * Configure `REVIEWS_APPS_SCRIPT_URL` in Vercel/local env to override.
 */
function getAppsScriptUrl(): string {
  return process.env.REVIEWS_APPS_SCRIPT_URL?.trim() || REVIEWS_API_URL;
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, maxLen);
}

/**
 * GET /api/reviews
 * Proxies read-only approved reviews from the Google Apps Script endpoint,
 * enforces strict field allowlisting (zero PII/Order Ref/Admin Notes), and disables caching.
 */
export async function GET() {
  const endpointUrl = getAppsScriptUrl();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12_000);

  try {
    const separator = endpointUrl.includes("?") ? "&" : "?";
    const freshUrl = `${endpointUrl}${separator}_ts=${Date.now()}`;

    const upstream = await fetch(freshUrl, {
      method: "GET",
      cache: "no-store",
      redirect: "follow",
      signal: controller.signal,
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { ok: false, error: "UPSTREAM_ERROR", message: "Unable to load student reviews right now." },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }

    const rawText = await upstream.text();
    let json: unknown;
    try {
      json = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        { ok: false, error: "INVALID_RESPONSE", message: "Received an invalid response while loading reviews." },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }

    const reviews = parseApprovedReviews(json);
    if (!reviews) {
      return NextResponse.json(
        { ok: false, error: "INVALID_RESPONSE", message: "Received an unexpected format while loading reviews." },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(reviews, {
      status: 200,
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "NETWORK_ERROR", message: "Could not reach the reviews service. Please try again shortly." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * POST /api/reviews
 * Server-side proxy to the Google Apps Script `doPost` handler.
 * Avoids all browser CORS/redirect restrictions WITHOUT using `mode: "no-cors"`.
 * Strictly validates inputs, strips privileged fields, and NEVER reports fake success.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { ok: false, error: "VALIDATION_ERROR", message: "Invalid review submission payload." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "VALIDATION_ERROR", message: "Invalid JSON request body." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Anti-spam honeypot check
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json(
      { ok: false, error: "VALIDATION_ERROR", message: "Submission could not be accepted." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const candidate = {
    name: typeof body.name === "string" ? body.name : "",
    department: typeof body.department === "string" ? body.department : "",
    semester: typeof body.semester === "string" ? body.semester : "",
    rating: Number(body.rating),
    review: typeof body.review === "string" ? body.review : "",
    orderReference: typeof body.orderReference === "string" ? body.orderReference : "",
    consent: body.consent === true,
    website: "",
    submissionId: typeof body.submissionId === "string" ? body.submissionId : "",
  };

  const validation = validateReviewSubmission(candidate);
  if (!validation.isValid) {
    const firstError =
      Object.values(validation.errors)[0] || "Please check all required fields.";
    return NextResponse.json(
      { ok: false, error: "VALIDATION_ERROR", message: firstError, errors: validation.errors },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const normalizedSemester = normalizeSemester(candidate.semester);
  if (!normalizedSemester) {
    const devDetail =
      process.env.NODE_ENV !== "production"
        ? ` (received: ${JSON.stringify(candidate.semester)})`
        : "";
    return NextResponse.json(
      {
        ok: false,
        error: "VALIDATION_ERROR",
        message: `Invalid semester.${devDetail}`,
        errors: { semester: `Please select a valid semester (1st–8th Semester).${devDetail}` },
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Strictly allowlist outbound fields — privileged fields (approvalStatus, adminNotes, avatarId) are NEVER forwarded
  const forwardPayload = {
    action: "submit_review",
    name: cleanText(candidate.name, REVIEW_LIMITS.nameMax),
    department: candidate.department,
    semester: normalizedSemester,
    rating: candidate.rating,
    review: cleanText(candidate.review, REVIEW_LIMITS.reviewMax),
    orderReference: cleanText(candidate.orderReference, REVIEW_LIMITS.orderRefMax).toUpperCase(),
    consent: true,
    website: "",
    submissionId: cleanText(candidate.submissionId, 64),
  };

  const endpointUrl = getAppsScriptUrl();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15_000);

  try {
    const upstream = await fetch(endpointUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(forwardPayload),
      redirect: "follow",
      cache: "no-store",
      signal: controller.signal,
    });

    const contentType = upstream.headers.get("content-type") || "";
    const rawText = await upstream.text();

    // Try JSON parse first
    let json: Record<string, unknown> | null = null;
    try {
      const parsed: unknown = JSON.parse(rawText);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        json = parsed as Record<string, unknown>;
      }
    } catch {
      json = null;
    }

    if (!json) {
      // Detect exact Apps Script missing-doPost error cleanly
      const missingDoPost = /Script function not found:\s*doPost/i.test(rawText);
      if (missingDoPost) {
        return NextResponse.json(
          {
            ok: false,
            error: "BACKEND_NOT_DEPLOYED",
            message:
              "Review submission handler (doPost) is not deployed on the backend yet. Please deploy the updated Google Apps Script version.",
          },
          { status: 503, headers: { "Cache-Control": "no-store" } }
        );
      }
      if (!contentType.includes("json") && rawText.trim().startsWith("<")) {
        return NextResponse.json(
          {
            ok: false,
            error: "SERVICE_UNAVAILABLE",
            message:
              "The review server returned an unexpected response. Please try again later.",
          },
          { status: 502, headers: { "Cache-Control": "no-store" } }
        );
      }
      return NextResponse.json(
        {
          ok: false,
          error: "INVALID_RESPONSE",
          message: "Could not confirm review submission from the server.",
        },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (json.ok === true || json.success === true) {
      return NextResponse.json(
        {
          ok: true,
          status: "pending",
          message:
            "Your review has been submitted successfully and is awaiting verification.",
        },
        { status: 201, headers: { "Cache-Control": "no-store" } }
      );
    }

    const errorCode = typeof json.error === "string" ? json.error : "SERVICE_UNAVAILABLE";
    const serverMessage =
      typeof json.message === "string" && json.message.trim()
        ? json.message.trim().slice(0, 240)
        : "Your review could not be accepted. Please verify your details and try again.";

    const statusCode =
      errorCode === "VALIDATION_ERROR"
        ? 400
        : errorCode === "DUPLICATE_SUBMISSION"
          ? 409
          : errorCode === "RATE_LIMITED"
            ? 429
            : 502;

    return NextResponse.json(
      { ok: false, error: errorCode, message: serverMessage },
      { status: statusCode, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "NETWORK_ERROR",
        message: "Could not reach the review submission server. Please try again shortly.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
