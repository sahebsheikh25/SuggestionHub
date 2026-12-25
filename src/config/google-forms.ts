/**
 * Central Google Forms Configuration
 * ------------------------------------------------------------
 * Exact Form ID and all 16 entry IDs extracted directly from:
 * https://docs.google.com/forms/d/e/1FAIpQLSfmj2SLk6gW1oyzYkli9Gr7AlNPaLyZn1q-ayYiYgZ_-mIeIg/viewform
 *
 * Google Form IDs and entry.* IDs are public HTML field identifiers
 * (not secrets). Environment variables can still override any value.
 */

export interface GoogleFormsEntryMap {
  orderReference: string;
  fullName: string;
  department: string;
  semester: string;
  academicYear: string;
  mobileNumber: string;
  email: string;
  productType: string;
  selectedSubjects: string;
  paperCodes: string;
  totalAmount: string;
  paymentMethod: string;
  utr: string;
  paymentStatus: string;
  deliveryStatus: string;
  orderTimestamp: string;
}

export interface GoogleFormsConfig {
  formId: string;
  entries: GoogleFormsEntryMap;
}

const VERIFIED_FORM_ID = "1FAIpQLSfmj2SLk6gW1oyzYkli9Gr7AlNPaLyZn1q-ayYiYgZ_-mIeIg";

const VERIFIED_ENTRIES: GoogleFormsEntryMap = {
  orderReference: "entry.25823134",
  fullName: "entry.532597520",
  department: "entry.1986473123",
  semester: "entry.1462581767",
  academicYear: "entry.1859613735",
  mobileNumber: "entry.2127116126",
  email: "entry.1488592378",
  productType: "entry.1228288542",
  selectedSubjects: "entry.1891972326",
  paperCodes: "entry.1050096422",
  totalAmount: "entry.1179731823",
  paymentMethod: "entry.1221078422",
  utr: "entry.253758880",
  paymentStatus: "entry.1308928250",
  deliveryStatus: "entry.2016253881",
  orderTimestamp: "entry.1057581533",
};

export const GOOGLE_FORMS_CONFIG: GoogleFormsConfig = {
  formId: process.env.NEXT_PUBLIC_GOOGLE_FORM_ID?.trim() || VERIFIED_FORM_ID,
  entries: {
    orderReference:
      process.env.NEXT_PUBLIC_GF_ENTRY_ORDER_REFERENCE?.trim() ||
      VERIFIED_ENTRIES.orderReference,
    fullName:
      process.env.NEXT_PUBLIC_GF_ENTRY_FULL_NAME?.trim() ||
      VERIFIED_ENTRIES.fullName,
    department:
      process.env.NEXT_PUBLIC_GF_ENTRY_DEPARTMENT?.trim() ||
      VERIFIED_ENTRIES.department,
    semester:
      process.env.NEXT_PUBLIC_GF_ENTRY_SEMESTER?.trim() ||
      VERIFIED_ENTRIES.semester,
    academicYear:
      process.env.NEXT_PUBLIC_GF_ENTRY_ACADEMIC_YEAR?.trim() ||
      VERIFIED_ENTRIES.academicYear,
    mobileNumber:
      process.env.NEXT_PUBLIC_GF_ENTRY_MOBILE?.trim() ||
      VERIFIED_ENTRIES.mobileNumber,
    email:
      process.env.NEXT_PUBLIC_GF_ENTRY_EMAIL?.trim() ||
      VERIFIED_ENTRIES.email,
    productType:
      process.env.NEXT_PUBLIC_GF_ENTRY_PRODUCT_TYPE?.trim() ||
      VERIFIED_ENTRIES.productType,
    selectedSubjects:
      process.env.NEXT_PUBLIC_GF_ENTRY_SELECTED_SUBJECTS?.trim() ||
      VERIFIED_ENTRIES.selectedSubjects,
    paperCodes:
      process.env.NEXT_PUBLIC_GF_ENTRY_PAPER_CODES?.trim() ||
      VERIFIED_ENTRIES.paperCodes,
    totalAmount:
      process.env.NEXT_PUBLIC_GF_ENTRY_TOTAL_AMOUNT?.trim() ||
      VERIFIED_ENTRIES.totalAmount,
    paymentMethod:
      process.env.NEXT_PUBLIC_GF_ENTRY_PAYMENT_METHOD?.trim() ||
      VERIFIED_ENTRIES.paymentMethod,
    utr:
      process.env.NEXT_PUBLIC_GF_ENTRY_UTR?.trim() ||
      VERIFIED_ENTRIES.utr,
    paymentStatus:
      process.env.NEXT_PUBLIC_GF_ENTRY_PAYMENT_STATUS?.trim() ||
      VERIFIED_ENTRIES.paymentStatus,
    deliveryStatus:
      process.env.NEXT_PUBLIC_GF_ENTRY_DELIVERY_STATUS?.trim() ||
      VERIFIED_ENTRIES.deliveryStatus,
    orderTimestamp:
      process.env.NEXT_PUBLIC_GF_ENTRY_ORDER_TIMESTAMP?.trim() ||
      VERIFIED_ENTRIES.orderTimestamp,
  },
};

export interface GoogleFormsConfigStatus {
  configured: boolean;
  missingKeys: string[];
  actionUrl: string | null;
}

const ENTRY_ENV_NAMES: Record<keyof GoogleFormsEntryMap, string> = {
  orderReference: "NEXT_PUBLIC_GF_ENTRY_ORDER_REFERENCE",
  fullName: "NEXT_PUBLIC_GF_ENTRY_FULL_NAME",
  department: "NEXT_PUBLIC_GF_ENTRY_DEPARTMENT",
  semester: "NEXT_PUBLIC_GF_ENTRY_SEMESTER",
  academicYear: "NEXT_PUBLIC_GF_ENTRY_ACADEMIC_YEAR",
  mobileNumber: "NEXT_PUBLIC_GF_ENTRY_MOBILE",
  email: "NEXT_PUBLIC_GF_ENTRY_EMAIL",
  productType: "NEXT_PUBLIC_GF_ENTRY_PRODUCT_TYPE",
  selectedSubjects: "NEXT_PUBLIC_GF_ENTRY_SELECTED_SUBJECTS",
  paperCodes: "NEXT_PUBLIC_GF_ENTRY_PAPER_CODES",
  totalAmount: "NEXT_PUBLIC_GF_ENTRY_TOTAL_AMOUNT",
  paymentMethod: "NEXT_PUBLIC_GF_ENTRY_PAYMENT_METHOD",
  utr: "NEXT_PUBLIC_GF_ENTRY_UTR",
  paymentStatus: "NEXT_PUBLIC_GF_ENTRY_PAYMENT_STATUS",
  deliveryStatus: "NEXT_PUBLIC_GF_ENTRY_DELIVERY_STATUS",
  orderTimestamp: "NEXT_PUBLIC_GF_ENTRY_ORDER_TIMESTAMP",
};

const ENTRY_ID_PATTERN = /^entry\.\d+$/;
const FORM_ID_PATTERN = /^[a-zA-Z0-9_-]{20,}$/;

export function getGoogleFormsConfigStatus(
  config: GoogleFormsConfig = GOOGLE_FORMS_CONFIG
): GoogleFormsConfigStatus {
  const missingKeys: string[] = [];

  if (!config.formId || !FORM_ID_PATTERN.test(config.formId)) {
    missingKeys.push("NEXT_PUBLIC_GOOGLE_FORM_ID");
  }

  (Object.keys(ENTRY_ENV_NAMES) as Array<keyof GoogleFormsEntryMap>).forEach((key) => {
    const value = config.entries[key];
    if (!value || !ENTRY_ID_PATTERN.test(value)) {
      missingKeys.push(ENTRY_ENV_NAMES[key]);
    }
  });

  const configured = missingKeys.length === 0;
  return {
    configured,
    missingKeys,
    actionUrl: configured
      ? `https://docs.google.com/forms/d/e/${encodeURIComponent(config.formId)}/formResponse`
      : null,
  };
}
