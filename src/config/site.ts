import type { DepartmentLabel, SemesterNumber } from "@/types/academic";

export const BRAND = {
  name: "SuggestionHub",
  signature: "POWERED BY SN SECURITY",
  parentBrand: "SN Security",
  tagline: "SMARTER PREPARATION. BETTER RESULTS.",
  footerMotto: "SECURE • LEARN • BUILD • GROW",
  heroHeading: "YOUR MAKAUT EXAM PREPARATION STARTS HERE.",
  heroSupporting:
    "Explore MAKAUT B.Tech semester-wise exam suggestions, subject previews, important topics and academic resources. Powered by SN Security.",
  confirmationMessage:
    "Your order has been submitted successfully. Payment verification is pending. After successful verification, SN Security will deliver your purchased suggestions manually.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://suggestion-sn-security.vercel.app",
} as const;

function parseOptionalPrice(raw: string | undefined): number | null {
  if (!raw) return null;
  const n = Number(raw.trim());
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

export const PRICING = {
  /** Micro Suggestion (4–5 pages condensed notes) is included FREE with ₹29 & ₹149 purchases. */
  MICRO_SUGGESTION_PRICE: 0,
  INDIVIDUAL_SUBJECT_PRICE: 29,
  COMPLETE_PACKAGE_PRICE: 149,
  /**
   * Optional genuine previous prices / documented MRP (env-driven ONLY).
   * Left null by default so no unverified strikethrough discounts are fabricated.
   * Set NEXT_PUBLIC_INDIVIDUAL_MRP / NEXT_PUBLIC_PACKAGE_MRP only when genuinely documented.
   */
  INDIVIDUAL_REFERENCE_PRICE: parseOptionalPrice(process.env.NEXT_PUBLIC_INDIVIDUAL_MRP),
  PACKAGE_REFERENCE_PRICE: parseOptionalPrice(process.env.NEXT_PUBLIC_PACKAGE_MRP),
  CURRENCY_CODE: "INR",
  CURRENCY_SYMBOL: "₹",
} as const;

export const DEPARTMENTS: readonly DepartmentLabel[] = ["CSE", "CSE-AI", "CSE-CS"] as const;

export const SEMESTERS: readonly SemesterNumber[] = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export const ACADEMIC_YEARS = [
  "2024-2025",
  "2025-2026",
  "2026-2027",
  "2027-2028",
] as const;

/**
 * Personal UPI Configuration.
 * Leave environment variables blank until the owner supplies real values.
 * Never invent UPI IDs, payee names, or scannable QR images.
 */
export const UPI_CONFIG = {
  upiId: process.env.NEXT_PUBLIC_UPI_ID?.trim() || "",
  payeeName: process.env.NEXT_PUBLIC_UPI_PAYEE_NAME?.trim() || "",
  qrImagePath: process.env.NEXT_PUBLIC_UPI_QR_IMAGE?.trim() || "/assets/images/upi-qr.jpg",
} as const;

export function isUpiConfigured(): boolean {
  return Boolean(UPI_CONFIG.upiId && UPI_CONFIG.payeeName);
}

/**
 * Official SN Security support & community channels.
 * Only real supplied contacts are configured (WhatsApp remains blank until supplied).
 */
export const SUPPORT_CONFIG = {
  email: process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || "tmsnsecure@gmail.com",
  whatsapp: process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP?.trim() || "",
  telegram: process.env.NEXT_PUBLIC_SUPPORT_TELEGRAM?.trim() || "https://t.me/tmsnsecurity",
  telegramCommunity:
    process.env.NEXT_PUBLIC_TELEGRAM_COMMUNITY?.trim() || "https://t.me/sncomunity",
  communityMessage: "Join our Telegram community for free Udemy courses.",
} as const;

export function hasAnySupportContact(): boolean {
  return Boolean(
    SUPPORT_CONFIG.email ||
      SUPPORT_CONFIG.whatsapp ||
      SUPPORT_CONFIG.telegram ||
      SUPPORT_CONFIG.telegramCommunity
  );
}

/**
 * Read-only Google Apps Script Web App URL for live order status lookup.
 * Leave blank until the owner deploys `google-apps-script/order-status-endpoint.gs`.
 * NEVER guess or fabricate a deployment URL.
 */
export const ORDER_STATUS_CONFIG = {
  endpointUrl: process.env.NEXT_PUBLIC_ORDER_STATUS_ENDPOINT?.trim() || "",
} as const;

export function isLiveStatusConfigured(): boolean {
  const url = ORDER_STATUS_CONFIG.endpointUrl;
  return Boolean(url && /^https:\/\/.+/.test(url));
}

/**
 * Student Reviews live refresh configuration.
 * Only genuine, admin-approved reviews from the live API are ever displayed.
 */
export const REVIEWS_CONFIG = {
  /** Keep approved live reviews fresh automatically (20 seconds). */
  refreshIntervalMs: 20_000,
} as const;
