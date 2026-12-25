import {
  GOOGLE_FORMS_CONFIG,
  getGoogleFormsConfigStatus,
  type GoogleFormsConfig,
} from "@/config/google-forms";
import type {
  GoogleFormsSubmissionResult,
  OrderSubmissionPayload,
  StoredOrderConfirmation,
} from "@/types/order";

export const ORDER_CONFIRMATION_STORAGE_KEY = "suggestion_last_order_v1";
const SUBMITTED_KEYS_STORAGE_KEY = "suggestion_submitted_idempotency_v1";

/**
 * Maps an OrderSubmissionPayload to Google Forms `URLSearchParams`
 * using ONLY real configured entry IDs from `GOOGLE_FORMS_CONFIG`.
 */
export function buildGoogleFormsBody(
  payload: OrderSubmissionPayload,
  config: GoogleFormsConfig = GOOGLE_FORMS_CONFIG
): URLSearchParams {
  const params = new URLSearchParams();
  params.append(config.entries.orderReference, payload.orderReference);
  params.append(config.entries.fullName, payload.fullName);
  params.append(config.entries.department, payload.department);
  params.append(config.entries.semester, payload.semester);
  params.append(config.entries.academicYear, payload.academicYear);
  params.append(config.entries.mobileNumber, payload.mobileNumber);
  params.append(config.entries.email, payload.email);
  params.append(config.entries.productType, payload.productType);
  params.append(config.entries.selectedSubjects, payload.selectedSubjects);
  params.append(config.entries.paperCodes, payload.paperCodes);
  params.append(config.entries.totalAmount, String(payload.totalAmount));
  params.append(config.entries.paymentMethod, payload.paymentMethod);
  params.append(config.entries.utr, payload.utr);
  // Always enforce pending verification and pending delivery — never auto-mark paid
  params.append(config.entries.paymentStatus, "Pending Verification");
  params.append(config.entries.deliveryStatus, "Pending");
  params.append(config.entries.orderTimestamp, payload.submittedAt);
  return params;
}

function getIdempotencyKey(payload: OrderSubmissionPayload): string {
  return `${payload.utr.trim().toUpperCase()}__${payload.totalAmount}__${payload.paperCodes}`;
}

function hasRecentSubmission(key: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.sessionStorage.getItem(SUBMITTED_KEYS_STORAGE_KEY);
    if (!raw) return false;
    const map = JSON.parse(raw) as Record<string, number>;
    const timestamp = map[key];
    if (!timestamp) return false;
    // Prevent duplicate submission of same UTR + cart within 15 minutes
    return Date.now() - timestamp < 15 * 60 * 1000;
  } catch {
    return false;
  }
}

function recordSubmissionKey(key: string): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.sessionStorage.getItem(SUBMITTED_KEYS_STORAGE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    map[key] = Date.now();
    window.sessionStorage.setItem(SUBMITTED_KEYS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // sessionStorage unavailable; skip gracefully
  }
}

/**
 * Submit an order payload to the configured Google Form.
 *
 * IMPORTANT BROWSER LIMITATION:
 * Direct browser POST to Google Forms `formResponse` requires `mode: "no-cors"`
 * because Google Forms does not return CORS headers for third-party origins.
 * Under `no-cors`, the browser returns an opaque response (`status: 0`), so the
 * client cannot programmatically distinguish HTTP 200 from HTTP 400 validation
 * errors inside Google Forms.
 *
 * This function:
 * 1. NEVER fakes success when Google Forms IDs are missing or invalid.
 * 2. Blocks accidental duplicate submissions with the same UTR + items.
 * 3. Returns an error on network/timeout failures.
 * 4. Explicitly marks successful transport as `mode: "no_cors_opaque"`.
 */
export async function submitOrderToGoogleForms(
  payload: OrderSubmissionPayload,
  config: GoogleFormsConfig = GOOGLE_FORMS_CONFIG
): Promise<GoogleFormsSubmissionResult> {
  const status = getGoogleFormsConfigStatus(config);
  if (!status.configured || !status.actionUrl) {
    return {
      ok: false,
      reason: "NOT_CONFIGURED",
      missingKeys: status.missingKeys,
      message:
        "Order submission is currently unavailable because the checkout endpoint is not yet configured by the store owner. No order was recorded and no payment was verified.",
    };
  }

  if (
    !payload.orderReference ||
    !payload.fullName ||
    !payload.email ||
    !payload.utr ||
    !payload.totalAmount ||
    payload.totalAmount <= 0
  ) {
    return {
      ok: false,
      reason: "INVALID_PAYLOAD",
      message: "Incomplete order details. Please review all required fields.",
    };
  }

  const idemKey = getIdempotencyKey(payload);
  if (hasRecentSubmission(idemKey)) {
    return {
      ok: false,
      reason: "DUPLICATE_SUBMISSION",
      message:
        "An order with this exact transaction reference and item selection was already submitted from this session. Please avoid submitting duplicates.",
    };
  }

  const body = buildGoogleFormsBody(payload, config);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    await fetch(status.actionUrl, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      },
      body: body.toString(),
      signal: controller.signal,
    });

    recordSubmissionKey(idemKey);

    return {
      ok: true,
      mode: "no_cors_opaque",
      orderReference: payload.orderReference,
      message:
        "Order request transmitted. Because browser-only submission cannot read the remote confirmation status, payment verification remains manual and pending.",
    };
  } catch {
    return {
      ok: false,
      reason: "NETWORK_ERROR",
      message:
        "Unable to reach the order submission service. Please check your internet connection and try again. Your cart has been preserved.",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export function saveOrderConfirmation(order: StoredOrderConfirmation): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(ORDER_CONFIRMATION_STORAGE_KEY, JSON.stringify(order));
  } catch {
    // ignore storage quota errors
  }
}

export function loadOrderConfirmation(): StoredOrderConfirmation | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(ORDER_CONFIRMATION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredOrderConfirmation;
  } catch {
    return null;
  }
}
