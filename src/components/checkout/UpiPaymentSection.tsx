"use client";

import { AlertCircle, Check, Copy, Loader2, QrCode, ShieldAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { UPI_CONFIG, isUpiConfigured } from "@/config/site";
import { formatINR } from "@/lib/pricing";

export function UpiPaymentSection({
  amount,
  utr,
  onUtrChange,
  utrError,
  onQrAvailabilityChange,
}: {
  amount: number;
  utr: string;
  onUtrChange: (value: string) => void;
  utrError?: string;
  onQrAvailabilityChange?: (available: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [qrStatus, setQrStatus] = useState<"loading" | "loaded" | "error">("loading");
  const [retried, setRetried] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  const configured = isUpiConfigured();
  const baseQrPath = UPI_CONFIG.qrImagePath || "/assets/images/upi-qr.jpg";
  const qrSrc = retried ? `${baseQrPath}?v=qr-refresh` : baseQrPath;
  const showQrImage = Boolean(baseQrPath) && qrStatus !== "error";

  // Detect already-cached images on mount/hydration where onLoad may have fired early
  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    if (img.complete) {
      if (img.naturalWidth > 0) {
        setQrStatus("loaded");
        onQrAvailabilityChange?.(true);
      } else if (!retried) {
        setRetried(true);
      } else {
        setQrStatus("error");
        onQrAvailabilityChange?.(false);
      }
    }
  }, [qrSrc, retried, onQrAvailabilityChange]);

  const handleCopyUpi = async () => {
    if (!UPI_CONFIG.upiId) return;
    try {
      await navigator.clipboard.writeText(UPI_CONFIG.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard API blocked; fail quietly
    }
  };

  return (
    <div className="cyber-panel p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-electric/40 bg-violet-electric/10 text-violet-neon">
            <QrCode className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
              Personal UPI Payment
            </h2>
            <p className="font-mono text-[11px] uppercase tracking-wider text-steel-300">
              Manual Verification Required • No Gateway
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-cyan-neon/35 bg-cyan-neon/10 px-3.5 py-2 text-right">
          <p className="font-mono text-[11px] uppercase tracking-widest text-cyan-neon">
            Exact Payable
          </p>
          <p className="type-price font-mono font-bold text-white">{formatINR(amount)}</p>
        </div>
      </div>

      {!configured && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-400/35 bg-amber-500/10 p-4 text-sm text-amber-100">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <div>
            <p className="font-semibold text-amber-200">
              UPI ID &amp; Payee Name Pending Configuration
            </p>
            <p className="mt-1 text-xs leading-relaxed text-amber-100/90">
              {showQrImage
                ? "Please verify the recipient details shown in your UPI app before confirming any transfer. UPI ID and payee name are still pending owner configuration."
                : "UPI ID, payee name, and QR image are not yet available. Do NOT transfer money until owner payment details are configured."}
            </p>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-6 md:grid-cols-12">
        {/* QR Display — strictly flat, square, unmodified, subtle glow on outer card only */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-void/80 p-4 sm:p-5 md:col-span-5">
          {showQrImage ? (
            <div className="mx-auto rounded-2xl bg-gradient-to-br from-cyan-neon/65 via-blue-500/45 to-violet-electric/65 p-[1.5px] shadow-[0_0_22px_rgba(32,217,255,0.16),0_0_28px_rgba(152,117,255,0.14)]">
              <div className="relative flex aspect-square w-[190px] max-w-full items-center justify-center overflow-hidden rounded-[14.5px] bg-white p-2 sm:w-[220px]">
                {qrStatus === "loading" && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center bg-white"
                  >
                    <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
                  </div>
                )}
                {/* Native <img> preserves exact unmodified QR pixels with zero transforms */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  ref={imgRef}
                  src={qrSrc}
                  alt={`UPI QR code${UPI_CONFIG.payeeName ? ` for ${UPI_CONFIG.payeeName}` : ""}`}
                  decoding="async"
                  loading="eager"
                  onLoad={() => {
                    setQrStatus("loaded");
                    onQrAvailabilityChange?.(true);
                  }}
                  onError={() => {
                    if (!retried) {
                      setRetried(true);
                      return;
                    }
                    setQrStatus("error");
                    onQrAvailabilityChange?.(false);
                  }}
                  className={`h-full w-full object-contain ${
                    qrStatus === "loaded" ? "opacity-100" : "opacity-0"
                  }`}
                />
              </div>
            </div>
          ) : (
            <div className="mx-auto flex aspect-square w-[190px] max-w-full flex-col items-center justify-center rounded-2xl border border-dashed border-amber-400/40 bg-navy-950/85 p-5 text-center sm:w-[220px]">
              <QrCode className="h-11 w-11 text-amber-300/75" />
              <p className="mt-3 font-mono text-xs uppercase tracking-wider text-amber-200">
                QR Image Unavailable
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-steel-300">
                Could not load <code>{baseQrPath}</code>. Ensure the file exists before
                accepting payments.
              </p>
            </div>
          )}
          <p className="mt-3 text-center font-mono text-[11px] uppercase tracking-widest text-steel-300">
            Scan with any UPI App
          </p>
        </div>

        {/* Details & Instructions */}
        <div className="space-y-4 md:col-span-7">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-navy-950/70 p-3.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-steel-300">
                Payee Name
              </p>
              <p className="mt-1 font-sans text-sm font-semibold text-white">
                {UPI_CONFIG.payeeName || "Pending Owner Configuration"}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-navy-950/70 p-3.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-steel-300">
                UPI ID
              </p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="truncate font-mono text-sm text-cyan-neon">
                  {UPI_CONFIG.upiId || "Pending Configuration"}
                </span>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  disabled={!UPI_CONFIG.upiId}
                  aria-label="Copy UPI ID"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-cyan-neon/35 bg-cyan-neon/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-cyan-neon transition-colors hover:bg-cyan-neon/20 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {copied ? (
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
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-navy-950/60 p-4">
            <p className="font-mono text-xs uppercase tracking-wider text-white">
              Payment Instructions
            </p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-steel-200">
              <li>Open any UPI application (GPay, PhonePe, Paytm, BHIM, etc.).</li>
              <li>Scan the QR code above{UPI_CONFIG.upiId ? " or pay using the listed UPI ID" : ""}.</li>
              <li>
                Send the exact payable amount:{" "}
                <strong className="font-mono text-cyan-neon">{formatINR(amount)}</strong>.
              </li>
              <li>Copy the 12-digit UTR / transaction reference number and enter it below.</li>
              <li>
                Submit your order. Payment verification is performed manually before PDF delivery.
              </li>
            </ol>
          </div>

          {/* UTR Input */}
          <div>
            <label
              htmlFor="checkout-utr"
              className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-steel-100"
            >
              UTR / Transaction Reference <span className="text-rose-400">*</span>
            </label>
            <input
              id="checkout-utr"
              type="text"
              inputMode="text"
              autoComplete="off"
              value={utr}
              onChange={(e) => onUtrChange(e.target.value)}
              placeholder="e.g., 435912345678 (8–32 alphanumeric)"
              aria-invalid={Boolean(utrError)}
              className="cyber-input font-mono uppercase tracking-wider"
            />
            {utrError && <p className="mt-1.5 text-xs text-rose-400">{utrError}</p>}
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-cyan-neon/20 bg-cyan-neon/5 p-3 text-xs leading-relaxed text-steel-300">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-cyan-neon" />
            <span>
              A UTR entry does not automatically confirm payment. SN Security verifies
              actual credit in their UPI/bank application before delivering any PDF.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
