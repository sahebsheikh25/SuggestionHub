"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Info,
  Loader2,
  Lock,
  ShoppingBag,
  Zap,
} from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { formatINR } from "@/lib/pricing";
import { ExamHighlightBadge } from "@/components/ui/ExamHighlightBadge";
import type { SemesterPackageProduct } from "@/types/product";

export function PackagePurchasePanel({ pkg }: { pkg: SemesterPackageProduct }) {
  const router = useRouter();
  const { addToCart, buyNow, isInCart, hydrated } = useCart();
  const [busyAction, setBusyAction] = useState<"buy" | "cart" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const inCart = hydrated && isInCart(pkg.id);

  const handleBuyNow = () => {
    if (busyAction) return;
    setActionError(null);
    setBusyAction("buy");
    const result = buyNow(pkg.id);
    if (result.ok && result.goToCheckout) {
      router.push("/checkout");
    } else {
      setActionError(result.message ?? "Unable to proceed to checkout. Please try again.");
      setBusyAction(null);
    }
  };

  const handleAddPackage = () => {
    if (busyAction) return;
    setActionError(null);
    setBusyAction("cart");
    const result = addToCart(pkg.id);
    if (!result.ok) {
      setActionError(result.message ?? "Unable to add package to cart.");
    }
    setBusyAction(null);
  };

  return (
    <div className="rounded-2xl border border-violet-electric/45 bg-gradient-to-br from-navy-900/95 via-navy-950/95 to-void p-5 shadow-neon-violet sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-[#FFAA45]">
          Complete Semester Package
        </p>
        <ExamHighlightBadge label="EXAM-FOCUSED PREPARATION" />
      </div>
      <div className="mt-2.5 flex items-baseline gap-2.5">
        <span className="type-price-lg font-mono font-bold text-[#FFAA45]">
          {formatINR(pkg.price)}
        </span>
        {pkg.savingsAmount > 0 && (
          <span className="font-mono text-sm text-steel-400 line-through">
            {formatINR(pkg.individualTotalValue)}
          </span>
        )}
      </div>

      {pkg.savingsAmount > 0 ? (
        <p className="mt-2 font-mono text-xs text-emerald-300">
          Saves {formatINR(pkg.savingsAmount)} ({pkg.savingsPercent}%) vs buying all{" "}
          {pkg.totalSubjects} subjects individually ({formatINR(pkg.individualTotalValue)}).
        </p>
      ) : (
        <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-sky-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
          <span>
            Buying all {pkg.totalSubjects} subjects individually totals{" "}
            {formatINR(pkg.individualTotalValue)}, which is{" "}
            {formatINR(Math.abs(pkg.savingsAmount))} cheaper than the flat{" "}
            {formatINR(pkg.price)} package price.
          </span>
        </p>
      )}

      {!pkg.isAvailable && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>
            PDF status: {pkg.publishedSubjectsCount}/{pkg.totalSubjects} published. This
            package accepts manual order requests; PDFs are delivered manually after
            payment verification and release.
          </span>
        </div>
      )}

      <div className="mt-5 space-y-2.5">
        {!pkg.isOrderable ? (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="flex min-h-[48px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/85 px-6 py-3 font-display text-xs uppercase tracking-wider text-slate-400"
          >
            <Lock className="h-4 w-4" /> Unavailable
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={busyAction !== null}
              aria-busy={busyAction === "buy"}
              className="exam-btn-orange min-h-[48px] w-full"
            >
              {busyAction === "buy" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Opening Checkout...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4" /> Buy Package — {formatINR(pkg.price)}
                </>
              )}
            </button>
            {inCart ? (
              <Link href="/cart" className="cyber-btn-secondary min-h-[46px] w-full">
                <Check className="h-4 w-4" /> View Package in Cart{" "}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleAddPackage}
                disabled={busyAction !== null}
                aria-busy={busyAction === "cart"}
                className="cyber-btn-secondary min-h-[46px] w-full"
              >
                {busyAction === "cart" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Adding...
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" /> Add Package to Cart
                  </>
                )}
              </button>
            )}
          </>
        )}

        {actionError && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{actionError}</span>
          </p>
        )}

        <Link
          href={`/domains/${pkg.domainId}/${pkg.semester}`}
          className="block rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2.5 text-center font-mono text-xs uppercase tracking-wider text-steel-200 transition-colors hover:border-cyan-neon/40 hover:text-cyan-neon"
        >
          Browse Individual Subjects
        </Link>
      </div>
    </div>
  );
}
