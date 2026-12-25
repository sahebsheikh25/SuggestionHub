import { ORDER_STATUS_CONFIG } from "@/config/site";
import {
  DELIVERY_STATUS_VALUES,
  PAYMENT_STATUS_VALUES,
  deriveOrderStatus,
} from "@/lib/order-status";
import type { DeliveryStatus, OrderStatus, PaymentStatus } from "@/types/order";

export interface LiveOrderStatusData {
  orderReference: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveryStatus: DeliveryStatus;
  lastUpdated: string;
}

export type LiveOrderStatusResult =
  | { ok: true; data: LiveOrderStatusData }
  | {
      ok: false;
      reason:
        | "NOT_CONFIGURED"
        | "INVALID_ORDER_REFERENCE"
        | "NOT_FOUND"
        | "INVALID_RESPONSE"
        | "NETWORK_ERROR";
      message: string;
    };

const ORDER_REF_PATTERN = /^SUG-[A-Z0-9-]{4,36}$/;

function isValidStatus<T extends string>(value: unknown, list: readonly T[]): value is T {
  return typeof value === "string" && (list as readonly string[]).includes(value);
}

/**
 * Safely parse and allowlist a live status JSON payload.
 * Drops any unexpected properties so PII can never leak into UI state.
 */
export function parseLiveOrderStatusPayload(
  raw: unknown,
  expectedRef: string
): LiveOrderStatusResult {
  if (!raw || typeof raw !== "object") {
    return {
      ok: false,
      reason: "INVALID_RESPONSE",
      message: "Live status service returned an unexpected response.",
    };
  }

  const obj = raw as Record<string, unknown>;
  if (obj.found === false) {
    if (obj.error === "INVALID_ORDER_REFERENCE") {
      return {
        ok: false,
        reason: "INVALID_ORDER_REFERENCE",
        message: "Order reference format is invalid.",
      };
    }
    return {
      ok: false,
      reason: "NOT_FOUND",
      message:
        "This order reference was not found in the order sheet yet. Please try refreshing in a moment.",
    };
  }

  if (obj.found !== true) {
    return {
      ok: false,
      reason: "INVALID_RESPONSE",
      message: "Live status service returned an incomplete response.",
    };
  }

  const ref = typeof obj.orderReference === "string" ? obj.orderReference.trim().toUpperCase() : "";
  if (ref !== expectedRef.toUpperCase()) {
    return {
      ok: false,
      reason: "INVALID_RESPONSE",
      message: "Live status response did not match your order reference.",
    };
  }

  if (
    !isValidStatus(obj.paymentStatus, PAYMENT_STATUS_VALUES) ||
    !isValidStatus(obj.deliveryStatus, DELIVERY_STATUS_VALUES)
  ) {
    return {
      ok: false,
      reason: "INVALID_RESPONSE",
      message: "Live status service returned unrecognized status values.",
    };
  }

  // Always derive Order Status directly from the actual returned Payment & Delivery statuses
  const derivedOrderStatus: OrderStatus = deriveOrderStatus(
    obj.paymentStatus,
    obj.deliveryStatus
  );

  const lastUpdated =
    typeof obj.lastUpdated === "string" && obj.lastUpdated.trim()
      ? obj.lastUpdated.trim()
      : new Date().toISOString();

  return {
    ok: true,
    data: {
      orderReference: ref,
      orderStatus: derivedOrderStatus,
      paymentStatus: obj.paymentStatus,
      deliveryStatus: obj.deliveryStatus,
      lastUpdated,
    },
  };
}

/**
 * Fetch the latest read-only status for a single Order Reference
 * from the owner's deployed Google Apps Script Web App.
 */
export async function fetchLiveOrderStatus(
  orderReference: string,
  endpointUrl: string = ORDER_STATUS_CONFIG.endpointUrl
): Promise<LiveOrderStatusResult> {
  const cleanUrl = endpointUrl.trim();
  if (!cleanUrl || !/^https:\/\/.+/.test(cleanUrl)) {
    return {
      ok: false,
      reason: "NOT_CONFIGURED",
      message:
        "Live status endpoint (NEXT_PUBLIC_ORDER_STATUS_ENDPOINT) is not configured yet. Showing your local submission snapshot — updates made in Google Sheets cannot sync until deployed and connected.",
    };
  }

  const cleanRef = orderReference.trim().toUpperCase();
  if (!ORDER_REF_PATTERN.test(cleanRef)) {
    return {
      ok: false,
      reason: "INVALID_ORDER_REFERENCE",
      message: "Invalid order reference format.",
    };
  }

  const separator = cleanUrl.includes("?") ? "&" : "?";
  // Cache-buster guarantees a fresh read on every manual refresh and auto-poll
  const requestUrl = `${cleanUrl}${separator}orderRef=${encodeURIComponent(cleanRef)}&_t=${Date.now()}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(requestUrl, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        reason: "NETWORK_ERROR",
        message: "Live status is temporarily unavailable. Showing locally saved order details.",
      };
    }

    const json: unknown = await response.json();
    return parseLiveOrderStatusPayload(json, cleanRef);
  } catch {
    return {
      ok: false,
      reason: "NETWORK_ERROR",
      message: "Live status is temporarily unavailable. Showing locally saved order details.",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
