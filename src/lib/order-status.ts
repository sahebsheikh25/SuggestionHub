import type { DeliveryStatus, OrderStatus, PaymentStatus } from "@/types/order";

export const ORDER_STATUS_VALUES: readonly OrderStatus[] = [
  "Submitted",
  "Under Verification",
  "Delivered",
  "Completed",
  "Rejected",
] as const;

export const PAYMENT_STATUS_VALUES: readonly PaymentStatus[] = [
  "Pending Verification",
  "Verified",
  "Rejected",
] as const;

export const DELIVERY_STATUS_VALUES: readonly DeliveryStatus[] = [
  "Pending",
  "Processing",
  "Delivered",
] as const;

/**
 * Authoritative Order Status derivation from actual Payment & Delivery statuses.
 * - Verified + Delivered  → "Delivered"
 * - Verified + Pending/Processing → "Under Verification"
 * - Rejected payment      → "Rejected"
 * - Pending Verification  → "Submitted"
 */
export function deriveOrderStatus(
  paymentStatus: PaymentStatus,
  deliveryStatus: DeliveryStatus
): OrderStatus {
  if (paymentStatus === "Rejected") return "Rejected";
  if (paymentStatus === "Verified" && deliveryStatus === "Delivered") return "Delivered";
  if (paymentStatus === "Verified") return "Under Verification";
  return "Submitted";
}

/**
 * Initial statuses assigned strictly at customer submission time.
 * A UTR submission MUST NEVER automatically mark payment as Verified.
 */
export function getInitialOrderStatuses(): {
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveryStatus: DeliveryStatus;
} {
  return {
    orderStatus: "Submitted",
    paymentStatus: "Pending Verification",
    deliveryStatus: "Pending",
  };
}

export type ProgressStepState = "completed" | "current" | "pending" | "rejected";

export interface OrderProgressStep {
  key: "submitted" | "verified" | "delivered";
  label: string;
  caption: string;
  state: ProgressStepState;
}

/**
 * Derive honest 3-step tracker states:
 * Order Submitted → Payment Verified → PDF Delivered.
 */
export function getOrderProgressSteps(
  paymentStatus: PaymentStatus,
  deliveryStatus: DeliveryStatus
): OrderProgressStep[] {
  const step1State: ProgressStepState = "completed";

  let step2State: ProgressStepState = "current";
  let step2Caption = "Pending manual UPI bank credit check";
  if (paymentStatus === "Verified") {
    step2State = "completed";
    step2Caption = "Payment credit confirmed by SN Security";
  } else if (paymentStatus === "Rejected") {
    step2State = "rejected";
    step2Caption = "Payment could not be verified";
  }

  let step3State: ProgressStepState = "pending";
  let step3Caption = "Sent manually via Email or WhatsApp after verification";
  if (paymentStatus === "Verified" && deliveryStatus === "Processing") {
    step3State = "current";
    step3Caption = "Preparing PDFs for manual dispatch";
  } else if (paymentStatus === "Verified" && deliveryStatus === "Delivered") {
    step3State = "completed";
    step3Caption = "PDFs dispatched via Email or WhatsApp";
  } else if (paymentStatus === "Rejected") {
    step3State = "pending";
    step3Caption = "Paused until payment issue is resolved";
  }

  return [
    {
      key: "submitted",
      label: "Order Submitted",
      caption: "Order request recorded for review",
      state: step1State,
    },
    {
      key: "verified",
      label: "Payment Verified",
      caption: step2Caption,
      state: step2State,
    },
    {
      key: "delivered",
      label: "PDF Delivered",
      caption: step3Caption,
      state: step3State,
    },
  ];
}

/**
 * Guard rule for the manual admin workflow (used in docs & tests):
 * Delivery cannot move to Processing or Delivered unless Payment is Verified.
 */
export function validateManualStatusUpdate(
  paymentStatus: PaymentStatus,
  deliveryStatus: DeliveryStatus
): { valid: boolean; reason?: string } {
  if (
    (deliveryStatus === "Processing" || deliveryStatus === "Delivered") &&
    paymentStatus !== "Verified"
  ) {
    return {
      valid: false,
      reason:
        "Cannot mark delivery as Processing or Delivered until Payment Status is manually marked Verified.",
    };
  }
  return { valid: true };
}
