"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Lock,
  Package,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { ACADEMIC_YEARS, DEPARTMENTS, SEMESTERS } from "@/config/site";
import { getGoogleFormsConfigStatus } from "@/config/google-forms";
import { useCart } from "@/hooks/useCart";
import { getCartScope, summarizeCartForOrder, validateOrderScopeMatch } from "@/lib/cart";
import { formatINR } from "@/lib/pricing";
import { normalizeMobile, normalizeUtr, validateCustomerForm } from "@/lib/validation";
import { generateOrderReference } from "@/lib/order-reference";
import { getInitialOrderStatuses } from "@/lib/order-status";
import { saveOrderConfirmation, submitOrderToGoogleForms } from "@/lib/google-forms";
import type { DepartmentLabel, SemesterNumber } from "@/types/academic";
import type {
  CustomerFormData,
  FormValidationErrors,
  OrderLineSnapshot,
  StoredOrderConfirmation,
} from "@/types/order";
import { UpiPaymentSection } from "@/components/checkout/UpiPaymentSection";

export function CheckoutClient() {
  const router = useRouter();
  const { cart, hydrated, clearCart, selectionHint } = useCart();
  const formsStatus = useMemo(() => getGoogleFormsConfigStatus(), []);
  const submitLockRef = useRef(false);

  const [formData, setFormData] = useState<CustomerFormData>({
    fullName: "",
    semester: "",
    academicYear: ACADEMIC_YEARS[2],
    mobileNumber: "",
    email: "",
    department: "",
    utr: "",
  });

  const [errors, setErrors] = useState<FormValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [qrAvailable, setQrAvailable] = useState(false);

  const cartScope = useMemo(() => getCartScope(cart.items), [cart.items]);

  // Authoritatively sync department & semester from cart items (preventing branch/semester mismatch)
  useEffect(() => {
    if (!hydrated) return;
    const dept = cartScope.singleDepartment ?? selectionHint.department ?? "";
    const sem = cartScope.singleSemester ?? selectionHint.semester ?? "";

    setFormData((prev) => ({
      ...prev,
      department: cartScope.hasSingleDepartment
        ? (cartScope.singleDepartment as DepartmentLabel)
        : prev.department || (dept as DepartmentLabel | ""),
      semester: cartScope.hasSingleSemester
        ? (cartScope.singleSemester as SemesterNumber)
        : prev.semester || (sem as SemesterNumber | ""),
    }));
  }, [
    hydrated,
    cartScope.hasSingleDepartment,
    cartScope.singleDepartment,
    cartScope.hasSingleSemester,
    cartScope.singleSemester,
    selectionHint.department,
    selectionHint.semester,
  ]);

  const orderSummary = useMemo(
    () => summarizeCartForOrder(cart.items),
    [cart.items]
  );

  const updateField = <K extends keyof CustomerFormData>(
    key: K,
    value: CustomerFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (submitError) setSubmitError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitLockRef.current || submitting) return;
    setSubmitError(null);

    if (cart.items.length === 0) {
      setSubmitError("Your cart is empty. Add published suggestions before checking out.");
      return;
    }

    const validation = validateCustomerForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      setSubmitError("Please correct the highlighted fields below.");
      return;
    }

    const scopeCheck = validateOrderScopeMatch(
      cart.items,
      formData.department,
      formData.semester
    );
    if (!scopeCheck.ok) {
      setSubmitError(scopeCheck.message);
      return;
    }

    if (!qrAvailable) {
      setSubmitError(
        "Order submission is disabled because the owner's UPI QR image is missing or failed to load. Please contact the store owner before making any payment."
      );
      return;
    }

    if (!formsStatus.configured) {
      setSubmitError(
        "Live order submission is not yet enabled because the store owner has not configured the order collection endpoint. No order was submitted and no payment was verified."
      );
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);

    try {
      const orderReference = generateOrderReference();
      const normalizedMobile = normalizeMobile(formData.mobileNumber);
      const normalizedUtr = normalizeUtr(formData.utr);
      const submittedAt = new Date().toISOString();

      const payload = {
        orderReference,
        fullName: formData.fullName.trim(),
        semester: String(scopeCheck.semester),
        academicYear: formData.academicYear.trim(),
        mobileNumber: normalizedMobile,
        email: formData.email.trim(),
        department: scopeCheck.department,
        productType: orderSummary.productTypeSummary,
        selectedSubjects: orderSummary.selectedSubjectsSummary,
        paperCodes: orderSummary.paperCodesSummary,
        totalAmount: cart.total,
        paymentMethod: "Personal UPI",
        utr: normalizedUtr,
        paymentStatus: "Pending Verification" as const,
        deliveryStatus: "Pending" as const,
        submittedAt,
      };

      const result = await submitOrderToGoogleForms(payload);
      if (!result.ok) {
        setSubmitError(result.message);
        return;
      }

      const lineSnapshots: OrderLineSnapshot[] = cart.items.map((item) => ({
        productId: item.productId,
        title: item.product.title,
        type: item.product.type,
        department: item.product.department,
        semester: item.product.semester,
        price: item.unitPrice,
        subjectNames:
          item.product.type === "package"
            ? item.product.includedSubjects.map((s) => s.paperName)
            : [item.product.paperName],
        paperCodes:
          item.product.type === "package"
            ? item.product.includedSubjects.map((s) => s.paperCode)
            : [item.product.paperCode],
      }));

      const initialStatuses = getInitialOrderStatuses();

      const confirmation: StoredOrderConfirmation = {
        orderReference,
        customer: {
          fullName: payload.fullName,
          semester: scopeCheck.semester,
          academicYear: payload.academicYear,
          mobileNumber: normalizedMobile,
          email: payload.email,
          department: payload.department,
        },
        utr: normalizedUtr,
        items: lineSnapshots,
        totalAmount: cart.total,
        productTypeSummary: orderSummary.productTypeSummary,
        selectedSubjectsSummary: orderSummary.selectedSubjectsSummary,
        paperCodesSummary: orderSummary.paperCodesSummary,
        submittedAt,
        orderStatus: initialStatuses.orderStatus,
        paymentStatus: initialStatuses.paymentStatus,
        deliveryStatus: initialStatuses.deliveryStatus,
        submissionMode: "no_cors_opaque",
        domainId: cart.items[0]?.product.domainId,
      };

      saveOrderConfirmation(confirmation);
      clearCart();
      router.push("/order-confirmation");
    } finally {
      setSubmitting(false);
      submitLockRef.current = false;
    }
  };

  if (!hydrated) {
    return (
      <div className="cyber-panel p-12 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-steel-400">
          Initializing checkout...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!formsStatus.configured && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-5 text-sm text-amber-100">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <div>
            <p className="font-display text-xs uppercase tracking-wider text-amber-200">
              Checkout Setup Pending
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-amber-100/90">
              Live order submission is awaiting owner configuration of the order
              collection endpoint and personal UPI details. Submissions are intentionally
              blocked rather than faking a successful order.
            </p>
          </div>
        </div>
      )}

      {cart.items.length === 0 ? (
        <div className="cyber-panel flex flex-col items-center px-6 py-16 text-center">
          <ShoppingBag className="h-10 w-10 text-cyan-neon/70" />
          <h2 className="mt-4 font-display text-xl uppercase tracking-wider text-white">
            No items in cart for checkout
          </h2>
          <p className="mt-2 max-w-md text-sm text-steel-400">
            Select Complete Subject Suggestions (₹29 + FREE Micro Suggestion) or a
            complete semester bundle (₹149) first to proceed with UPI payment and checkout.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/subjects" className="cyber-btn-primary">
              Browse Subjects
            </Link>
            <Link href="/semesters" className="cyber-btn-secondary">
              Browse Semesters
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="grid gap-8 lg:grid-cols-12">
          {/* Left column: Customer Details + UPI Payment */}
          <div className="min-w-0 space-y-6 lg:col-span-7">
            <div className="cyber-panel p-4 sm:p-7">
              <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
                1. Student & Delivery Details
              </h2>
              <p className="mt-1 text-sm text-steel-400">
                Only the 6 required academic and contact fields are collected for manual
                verification and PDF delivery.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {/* 1. Full Name */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-full-name"
                    className="mb-2 block font-mono text-[13px] uppercase tracking-wider text-steel-100"
                  >
                    Full Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="checkout-full-name"
                    type="text"
                    autoComplete="name"
                    value={formData.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    placeholder="Enter your full name"
                    aria-invalid={Boolean(errors.fullName)}
                    className="cyber-input"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-rose-400">{errors.fullName}</p>
                  )}
                </div>

                {/* 6. Department */}
                <div>
                  <label
                    htmlFor="checkout-department"
                    className="mb-2 block font-mono text-[13px] uppercase tracking-wider text-steel-100"
                  >
                    Department <span className="text-rose-400">*</span>
                  </label>
                  <select
                    id="checkout-department"
                    value={formData.department}
                    disabled={cartScope.hasSingleDepartment}
                    onChange={(e) =>
                      updateField("department", e.target.value as DepartmentLabel | "")
                    }
                    aria-invalid={Boolean(errors.department)}
                    className="cyber-input disabled:cursor-not-allowed disabled:opacity-80"
                  >
                    <option value="">Select Department</option>
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  {cartScope.hasSingleDepartment && (
                    <p className="mt-1 text-[11px] text-cyan-neon/80">
                      Locked to your selected {cartScope.singleDepartment} subject(s).
                    </p>
                  )}
                  {errors.department && (
                    <p className="mt-1 text-xs text-rose-400">{errors.department}</p>
                  )}
                </div>

                {/* 2. Semester */}
                <div>
                  <label
                    htmlFor="checkout-semester"
                    className="mb-2 block font-mono text-[13px] uppercase tracking-wider text-steel-100"
                  >
                    Semester <span className="text-rose-400">*</span>
                  </label>
                  <select
                    id="checkout-semester"
                    value={formData.semester}
                    disabled={cartScope.hasSingleSemester}
                    onChange={(e) =>
                      updateField(
                        "semester",
                        e.target.value ? (Number(e.target.value) as SemesterNumber) : ""
                      )
                    }
                    aria-invalid={Boolean(errors.semester)}
                    className="cyber-input disabled:cursor-not-allowed disabled:opacity-80"
                  >
                    <option value="">Select Semester</option>
                    {SEMESTERS.map((sem) => (
                      <option key={sem} value={sem}>
                        Semester {sem}
                      </option>
                    ))}
                  </select>
                  {cartScope.hasSingleSemester && (
                    <p className="mt-1 text-[11px] text-cyan-neon/80">
                      Locked to Semester {cartScope.singleSemester}.
                    </p>
                  )}
                  {errors.semester && (
                    <p className="mt-1 text-xs text-rose-400">{errors.semester}</p>
                  )}
                </div>

                {/* 3. Academic Year */}
                <div>
                  <label
                    htmlFor="checkout-academic-year"
                    className="mb-2 block font-mono text-[13px] uppercase tracking-wider text-steel-100"
                  >
                    Academic Year <span className="text-rose-400">*</span>
                  </label>
                  <select
                    id="checkout-academic-year"
                    value={formData.academicYear}
                    onChange={(e) => updateField("academicYear", e.target.value)}
                    aria-invalid={Boolean(errors.academicYear)}
                    className="cyber-input"
                  >
                    {ACADEMIC_YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                  {errors.academicYear && (
                    <p className="mt-1 text-xs text-rose-400">{errors.academicYear}</p>
                  )}
                </div>

                {/* 4. Mobile Number */}
                <div>
                  <label
                    htmlFor="checkout-mobile"
                    className="mb-2 block font-mono text-[13px] uppercase tracking-wider text-steel-100"
                  >
                    Mobile Number (WhatsApp) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="checkout-mobile"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    value={formData.mobileNumber}
                    onChange={(e) => updateField("mobileNumber", e.target.value)}
                    placeholder="10-digit mobile number"
                    aria-invalid={Boolean(errors.mobileNumber)}
                    className="cyber-input font-mono"
                  />
                  {errors.mobileNumber && (
                    <p className="mt-1 text-xs text-rose-400">{errors.mobileNumber}</p>
                  )}
                </div>

                {/* 5. Email */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-email"
                    className="mb-2 block font-mono text-[13px] uppercase tracking-wider text-steel-100"
                  >
                    Email Address <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    className="cyber-input"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-rose-400">{errors.email}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Personal UPI Payment & UTR */}
            <UpiPaymentSection
              amount={cart.total}
              utr={formData.utr}
              onUtrChange={(value) => updateField("utr", value)}
              utrError={errors.utr}
              onQrAvailabilityChange={setQrAvailable}
            />
          </div>

          {/* Right column: Order Summary & Submit */}
          <aside className="lg:col-span-5">
            <div className="cyber-panel sticky top-24 p-6 sm:p-7">
              <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
                Order Summary
              </h2>

              <ul className="mt-5 space-y-3">
                {cart.items.map((item) => (
                  <li
                    key={item.productId}
                    className="rounded-xl border border-white/10 bg-void/70 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-neon">
                          {item.product.type === "package"
                            ? "Complete Semester Package"
                            : item.product.type === "micro_suggestion"
                              ? "Micro Suggestion"
                              : "Complete Subject Suggestion"}{" "}
                          • {item.product.department} Sem {item.product.semester}
                        </span>
                        <p className="mt-1 font-sans text-sm font-semibold text-white">
                          {item.product.title}
                        </p>
                        {item.product.type !== "package" ? (
                          <p className="mt-1 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-steel-300">
                            <span>{item.product.paperCode} •</span>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#16A34A]/75 bg-[#16A34A]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#22C55E]">
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#16A34A] shadow-[0_0_8px_#16A34A]" />
                              {item.product.isAvailable ? "PDF Available" : "Order Open • PDF Pending"}
                            </span>
                          </p>
                        ) : (
                          <p className="mt-1 flex items-center gap-1 font-mono text-[11px] text-violet-neon">
                            <Package className="h-3 w-3" />
                            {item.product.includedSubjects
                              .map((s) => s.paperCode)
                              .join(", ")}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 font-mono text-sm font-bold text-white">
                        {formatINR(item.unitPrice)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-sm">
                <div className="flex justify-between text-steel-300">
                  <span>Product Type</span>
                  <span className="text-right font-mono text-xs text-white">
                    {orderSummary.productTypeSummary}
                  </span>
                </div>
                <div className="flex justify-between text-steel-300">
                  <span>Payment Method</span>
                  <span className="font-mono text-xs text-violet-neon">Personal UPI</span>
                </div>
                <div className="flex justify-between text-steel-300">
                  <span>Delivery</span>
                  <span className="font-mono text-xs text-steel-200">
                    Manual Email / WhatsApp
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="font-display text-xs uppercase tracking-wider text-white">
                    Total Payable
                  </span>
                  <span className="type-price font-mono font-bold text-cyan-neon">
                    {formatINR(cart.total)}
                  </span>
                </div>
              </div>

              {cartScope.isMixed && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-100"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <span>
                    Your cart contains subjects from multiple departments or semesters (
                    {cartScope.departments.join(", ")} • Sem{" "}
                    {cartScope.semesters.join(", Sem ")}). Remove extra items and submit
                    separate orders per department and semester so the exact PDF is
                    delivered.
                  </span>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-200"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{submitError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !qrAvailable || cartScope.isMixed}
                className="cyber-btn-primary mt-6 w-full py-3.5"
              >
                {submitting ? (
                  "Submitting Order..."
                ) : !qrAvailable ? (
                  <>
                    <Lock className="h-4 w-4" /> Payment QR Unavailable
                  </>
                ) : !formsStatus.configured ? (
                  <>
                    <Lock className="h-4 w-4" /> Submit Unavailable (Setup Pending)
                  </>
                ) : (
                  <>
                    Submit Order for Verification <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-steel-400">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-neon/75" />
                <span>
                  By submitting, you acknowledge that payment verification and PDF
                  delivery are handled manually by SN Security. See our{" "}
                  <Link href="/policies/refund" className="text-cyan-neon hover:underline">
                    Refund Policy
                  </Link>
                  .
                </span>
              </p>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}
