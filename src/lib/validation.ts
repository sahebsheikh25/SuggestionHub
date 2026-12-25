import type { CustomerFormData, FormValidationErrors } from "@/types/order";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_PATTERN = /^[6-9]\d{9}$/;
const UTR_PATTERN = /^[A-Za-z0-9]{8,32}$/;

export function normalizeMobile(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  return digits;
}

export function normalizeUtr(value: string): string {
  return value.replace(/\s+/g, "").toUpperCase();
}

export function validateCustomerForm(data: CustomerFormData): {
  isValid: boolean;
  errors: FormValidationErrors;
} {
  const errors: FormValidationErrors = {};

  const fullName = data.fullName.trim();
  if (!fullName) {
    errors.fullName = "Full name is required.";
  } else if (fullName.length < 3) {
    errors.fullName = "Please enter your full name (at least 3 characters).";
  } else if (fullName.length > 100) {
    errors.fullName = "Name must be 100 characters or fewer.";
  }

  if (!data.semester || data.semester < 1 || data.semester > 8) {
    errors.semester = "Please select your semester (1–8).";
  }

  const academicYear = data.academicYear.trim();
  if (!academicYear) {
    errors.academicYear = "Please select or enter your academic year.";
  } else if (!/^\d{4}\s*-\s*\d{2,4}$/.test(academicYear)) {
    errors.academicYear = "Use the format YYYY-YYYY (e.g., 2026-2027).";
  }

  const mobile = normalizeMobile(data.mobileNumber);
  if (!mobile) {
    errors.mobileNumber = "Mobile number is required for delivery communication.";
  } else if (!INDIAN_MOBILE_PATTERN.test(mobile)) {
    errors.mobileNumber = "Enter a valid 10-digit Indian mobile number.";
  }

  const email = data.email.trim();
  if (!email) {
    errors.email = "Email address is required for PDF delivery.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!data.department || !["CSE", "CSE-AI", "CSE-CS"].includes(data.department)) {
    errors.department = "Please select your department (CSE, CSE-AI, or CSE-CS).";
  }

  const utr = normalizeUtr(data.utr);
  if (!utr) {
    errors.utr = "Enter the UPI UTR / transaction reference after completing payment.";
  } else if (!UTR_PATTERN.test(utr)) {
    errors.utr = "UTR must be 8–32 alphanumeric characters (no spaces or symbols).";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
