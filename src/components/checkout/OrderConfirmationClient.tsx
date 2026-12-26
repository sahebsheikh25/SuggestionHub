"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  Loader2,
  MailCheck,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { BRAND, isLiveStatusConfigured } from "@/config/site";
import { loadOrderConfirmation } from "@/lib/google-forms";
import { getOrderProgressSteps } from "@/lib/order-status";
import { fetchLiveOrderStatus } from "@/lib/order-status-api";
import { formatINR } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import type {
  DeliveryStatus,
  OrderStatus,
  PaymentStatus,
  StoredOrderConfirmation,
} from "@/types/order";

const AUTO_REFRESH_INTERVAL_MS = 30_000;

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  try {
    return `${date.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })} IST`;
  } catch {
    return iso;
  }
}

export function OrderConfirmationClient() {
  const [order, setOrder] = useState<StoredOrderConfirmation | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);

  // Live status state (updated strictly from the deployed read-only endpoint)
  const [liveStatus, setLiveStatus] = useState<{
    orderStatus: OrderStatus;
    paymentStatus: PaymentStatus;
    deliveryStatus: DeliveryStatus;
    lastUpdated: string;
  } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    tone: "info" | "warning" | "success";
    text: string;
  } | null>(null);

  const liveEndpointConfigured = isLiveStatusConfigured();

  useEffect(() => {
    setOrder(loadOrderConfirmation());
    setLoaded(true);
    if (!liveEndpointConfigured) {
      setStatusMessage({
        tone: "warning",
        text: "Live status endpoint (NEXT_PUBLIC_ORDER_STATUS_ENDPOINT) is not configured yet. Showing your local submission snapshot — updates made in Google Sheets cannot sync until the Apps Script Web App is deployed and connected.",
      });
    }
  }, [liveEndpointConfigured]);

  const refreshOrderStatus = useCallback(
    async (orderRef: string, isBackground = false) => {
      if (!liveEndpointConfigured) {
        setLiveStatus(null);
        setStatusMessage({
          tone: "warning",
          text: "Live status endpoint (NEXT_PUBLIC_ORDER_STATUS_ENDPOINT) is not configured yet. Showing your local submission snapshot — not freshly verified.",
        });
        return;
      }

      setRefreshing(true);
      if (!isBackground) setStatusMessage(null);

      try {
        const result = await fetchLiveOrderStatus(orderRef);
        if (result.ok) {
          setLiveStatus({
            orderStatus: result.data.orderStatus,
            paymentStatus: result.data.paymentStatus,
            deliveryStatus: result.data.deliveryStatus,
            lastUpdated: result.data.lastUpdated,
          });
          setStatusMessage({
            tone: "success",
            text: "Live order status synced directly from Google Sheets.",
          });
        } else {
          setStatusMessage({
            tone: "warning",
            text: `${result.message} Displayed values are NOT freshly verified.`,
          });
        }
      } finally {
        setRefreshing(false);
      }
    },
    [liveEndpointConfigured]
  );

  // Initial fetch + periodic auto-refresh every 30s while tab is visible
  useEffect(() => {
    if (!loaded || !order || !liveEndpointConfigured) return;

    void refreshOrderStatus(order.orderReference, true);

    const intervalId = setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshOrderStatus(order.orderReference, true);
      }
    }, AUTO_REFRESH_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [loaded, order, liveEndpointConfigured, refreshOrderStatus]);

  const handleCopyReference = async (refCode: string) => {
    try {
      await navigator.clipboard.writeText(refCode);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2500);
    } catch {
      // Clipboard blocked; ignore silently
    }
  };

  if (!loaded) {
    return (
      <div className="cyber-panel p-12 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-steel-300">
          Loading order details...
        </p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="cyber-panel flex flex-col items-center px-6 py-14 text-center">
        <ShoppingBag className="h-10 w-10 text-cyan-neon/75" />
        <h2 className="type-h2 mt-4 font-display font-bold uppercase tracking-wider text-white">
          No Recent Order in This Session
        </h2>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-steel-300 sm:text-[15px]">
          For your privacy, order confirmation snapshots are stored only in your current
          browser session. Private order records are never exposed publicly.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/subjects" className="cyber-btn-primary">
            Explore Subjects
          </Link>
          <Link href="/contact" className="cyber-btn-secondary">
            Contact Support
          </Link>
        </div>
      </div>
    );
  }

  // Prefer strictly verified live endpoint values when fetched; otherwise local snapshot
  const orderStatus: OrderStatus =
    liveStatus?.orderStatus ?? order.orderStatus ?? "Submitted";
  const paymentStatus: PaymentStatus =
    liveStatus?.paymentStatus ?? order.paymentStatus ?? "Pending Verification";
  const deliveryStatus: DeliveryStatus =
    liveStatus?.deliveryStatus ?? order.deliveryStatus ?? "Pending";
  const lastUpdatedIso = liveStatus?.lastUpdated ?? order.submittedAt;
  const steps = getOrderProgressSteps(paymentStatus, deliveryStatus);

  const paymentTone =
    paymentStatus === "Verified"
      ? "text-emerald-300 border-emerald-400/35 bg-emerald-500/10"
      : paymentStatus === "Rejected"
        ? "text-rose-300 border-rose-400/35 bg-rose-500/10"
        : "text-amber-200 border-amber-400/35 bg-amber-500/10";

  const deliveryTone =
    deliveryStatus === "Delivered"
      ? "text-emerald-300 border-emerald-400/35 bg-emerald-500/10"
      : deliveryStatus === "Processing"
        ? "text-cyan-neon border-cyan-neon/35 bg-cyan-neon/10"
        : "text-violet-neon border-violet-electric/35 bg-violet-electric/10";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Status Banner */}
      <div className="rounded-2xl border border-cyan-neon/35 bg-gradient-to-br from-navy-900/95 via-navy-950/95 to-void p-6 text-center shadow-glass sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-neon/45 bg-cyan-neon/15 text-cyan-neon">
          {paymentStatus === "Verified" && deliveryStatus === "Delivered" ? (
            <CheckCircle2 className="h-6 w-6 text-emerald-300" />
          ) : (
            <ClipboardCheck className="h-6 w-6" />
          )}
        </div>
        <h1 className="type-h2 mt-4 font-display font-bold uppercase tracking-wide text-white">
          {paymentStatus === "Verified" && deliveryStatus === "Delivered"
            ? "Order Completed"
            : "Order Submitted"}
        </h1>
        <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-steel-200 sm:text-[15px]">
          {paymentStatus === "Verified" && deliveryStatus === "Delivered"
            ? "Your payment has been verified and your purchased suggestions have been marked delivered by SN Security."
            : BRAND.confirmationMessage}
        </p>

        <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-3 rounded-xl border border-cyan-neon/35 bg-void/85 px-4 py-2.5">
          <span className="font-mono text-[11px] uppercase tracking-widest text-steel-300">
            Order Reference
          </span>
          <span className="font-mono text-base font-bold tracking-wider text-cyan-neon sm:text-lg">
            {order.orderReference}
          </span>
          <button
            type="button"
            onClick={() => handleCopyReference(order.orderReference)}
            aria-label="Copy order reference"
            className="inline-flex items-center gap-1 rounded-lg border border-cyan-neon/35 bg-cyan-neon/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-cyan-neon transition-colors hover:bg-cyan-neon/20"
          >
            {copiedRef ? (
              <>
                <Check className="h-3 w-3" /> Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" /> Copy
              </>
            )}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <p className="font-mono text-xs text-steel-300">
            Submitted: {formatTimestamp(order.submittedAt)}
          </p>
          <button
            type="button"
            onClick={() => void refreshOrderStatus(order.orderReference, false)}
            disabled={refreshing}
            aria-busy={refreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-neon/40 bg-cyan-neon/10 px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-cyan-neon transition-colors hover:bg-cyan-neon/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {refreshing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Refreshing...
              </>
            ) : (
              <>
                <RefreshCw className="h-3.5 w-3.5" /> Refresh Status
              </>
            )}
          </button>
        </div>

        {liveStatus && (
          <p className="mt-2 font-mono text-[11px] text-emerald-300">
            Live status synced • Last Updated: {formatTimestamp(lastUpdatedIso)}
          </p>
        )}

        {statusMessage && (
          <div
            role={statusMessage.tone === "warning" ? "alert" : "status"}
            className={cn(
              "mx-auto mt-3 flex max-w-lg items-start justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs leading-relaxed",
              statusMessage.tone === "warning"
                ? "border-amber-400/35 bg-amber-500/10 text-amber-100"
                : statusMessage.tone === "success"
                  ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-100"
                  : "border-cyan-neon/30 bg-cyan-neon/10 text-cyan-50"
            )}
          >
            {statusMessage.tone === "warning" ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}
      </div>

      {/* 3-Step Visual Progress Tracker */}
      <div className="cyber-panel p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-white">
            Verification &amp; Delivery Progress
          </h2>
          <span className="rounded-full border border-cyan-neon/30 bg-cyan-neon/10 px-3 py-0.5 font-mono text-[11px] uppercase tracking-wider text-cyan-neon">
            Order Status: {orderStatus}
          </span>
        </div>

        <ol className="grid gap-4 sm:grid-cols-3">
          {steps.map((step, index) => {
            const isCompleted = step.state === "completed";
            const isCurrent = step.state === "current";
            const isRejected = step.state === "rejected";

            return (
              <motion.li
                key={step.key}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.08 }}
                className={cn(
                  "relative rounded-xl border p-4 transition-colors",
                  isCompleted
                    ? "border-emerald-400/40 bg-emerald-500/10"
                    : isRejected
                      ? "border-rose-400/40 bg-rose-500/10"
                      : isCurrent
                        ? "border-amber-400/40 bg-amber-500/10"
                        : "border-white/10 bg-void/60"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-bold",
                      isCompleted
                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                        : isRejected
                          ? "border-rose-400 bg-rose-500/20 text-rose-300"
                          : isCurrent
                            ? "border-amber-400 bg-amber-500/20 text-amber-200"
                            : "border-white/20 bg-navy-900 text-steel-400"
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : isRejected ? (
                      <XCircle className="h-4 w-4" />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <span className="font-display text-xs font-bold uppercase tracking-wider text-white">
                    {step.label}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-steel-300">
                  {step.caption}
                </p>
              </motion.li>
            );
          })}
        </ol>
      </div>

      {/* Explicit Status Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={cn("flex items-center gap-3.5 rounded-2xl border p-4 sm:p-5", paymentTone)}>
          <Clock className="h-6 w-6 shrink-0" />
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest opacity-85">
              Payment Status
            </p>
            <p className="font-display text-sm font-bold uppercase tracking-wider">
              {paymentStatus}
            </p>
          </div>
        </div>
        <div className={cn("flex items-center gap-3.5 rounded-2xl border p-4 sm:p-5", deliveryTone)}>
          <MailCheck className="h-6 w-6 shrink-0" />
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest opacity-85">
              Delivery Status
            </p>
            <p className="font-display text-sm font-bold uppercase tracking-wider">
              {deliveryStatus}
            </p>
          </div>
        </div>
      </div>

      {/* Order Snapshot */}
      <div className="cyber-panel p-5 sm:p-7">
        <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
          Order Summary
        </h2>

        <div className="mt-4 grid gap-4 border-b border-white/15 pb-5 text-sm sm:grid-cols-2">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-steel-300">
              Customer Name
            </p>
            <p className="mt-0.5 font-medium text-white">{order.customer.fullName}</p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-steel-300">
              Department &amp; Semester
            </p>
            <p className="mt-0.5 text-white">
              {order.customer.department} — Semester {order.customer.semester} ({order.customer.academicYear})
            </p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-steel-300">
              Email Address
            </p>
            <p className="mt-0.5 break-all text-white">{order.customer.email}</p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-steel-300">
              Mobile (WhatsApp)
            </p>
            <p className="mt-0.5 font-mono text-white">{order.customer.mobileNumber}</p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-steel-300">
              Submitted UTR
            </p>
            <p className="mt-0.5 break-all font-mono text-cyan-neon">{order.utr}</p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-steel-300">
              Total Amount
            </p>
            <p className="type-price mt-0.5 font-mono font-bold text-white">
              {formatINR(order.totalAmount)}
            </p>
          </div>
        </div>

        <h3 className="mt-5 font-mono text-xs uppercase tracking-widest text-cyan-neon">
          Purchased Subjects &amp; Packages
        </h3>
        <ul className="mt-3 space-y-2.5">
          {order.items.map((item) => (
            <li
              key={item.productId}
              className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-white/10 bg-void/65 p-3.5 text-sm"
            >
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-white">{item.title}</p>
                <p className="mt-0.5 font-mono text-xs text-steel-300">
                  {item.paperCodes.join(", ")}
                </p>
              </div>
              <span className="shrink-0 font-mono text-sm font-bold text-white">
                {formatINR(item.price)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Registered Email & Spam / Junk Folder Delivery Notice */}
      <div className="flex items-start gap-3.5 rounded-2xl border border-[#FF8A24]/40 bg-[#FF8A24]/10 p-4 text-xs leading-relaxed text-[#F5F7FF] sm:p-5 sm:text-sm">
        <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#FFAA45]" />
        <div className="space-y-1.5">
          <p className="font-display text-xs font-bold uppercase tracking-wider text-[#FFAA45] sm:text-sm">
            PDF Email Delivery Notice
          </p>
          <p>
            Your purchased PDF will be delivered to your registered email address{" "}
            <strong className="break-all rounded bg-void/70 px-1.5 py-0.5 font-mono text-[#20D9FF]">
              {order.customer.email}
            </strong>{" "}
            after payment verification.
          </p>
          <p className="text-[#ffe4c4]">
            Please check your <strong>Inbox</strong>. If you cannot find our email,
            check your <strong>Spam / Junk folder</strong> too. If you find it there,
            mark it as <strong>Not Spam</strong>.
          </p>
          {paymentStatus !== "Verified" && (
            <p className="font-mono text-[11px] text-amber-200">
              Current status: {paymentStatus} — your PDF has not been delivered yet.
            </p>
          )}
        </div>
      </div>

      {/* Honest Limitation & Manual Verification Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-cyan-neon/25 bg-cyan-neon/5 p-4 text-xs leading-relaxed text-steel-200 sm:p-5 sm:text-sm">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-cyan-neon" />
        <div className="space-y-1.5">
          <p className="font-semibold text-white">
            Manual Verification &amp; Privacy Notice
          </p>
          <p>
            Submitting a UTR reference does <strong>not</strong> verify payment
            automatically. Only the owner updates statuses after confirming actual UPI
            credit. When live status is enabled, this page refreshes every 30 seconds
            while open and fetches only status fields (never exposing private sheet data
            or personal information).
          </p>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className="cyber-btn-secondary">
          Return Home
        </Link>
        <Link href="/subjects" className="cyber-btn-primary">
          Browse More Subjects
        </Link>
      </div>
    </div>
  );
}
