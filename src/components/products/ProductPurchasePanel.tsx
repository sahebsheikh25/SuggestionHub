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
import type { IndividualProduct } from "@/types/product";

export function ProductPurchasePanel({ product }: { product: IndividualProduct }) {
  const router = useRouter();
  const { addToCart, buyNow, isInCart, isSubjectCoveredByPackage, hydrated } = useCart();
  const [busyAction, setBusyAction] = useState<"buy" | "cart" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const inCart = hydrated && isInCart(product.id);
  const coveredByPkg = hydrated && isSubjectCoveredByPackage(product.subjectId);

  const handleBuyNow = () => {
    if (busyAction) return;
    setActionError(null);
    setBusyAction("buy");
    const result = buyNow(product.id);
    if (result.ok && result.goToCheckout) {
      router.push("/checkout");
    } else {
      setActionError(result.message ?? "Unable to proceed to checkout. Please try again.");
      setBusyAction(null);
    }
  };

  const handleAddToCart = () => {
    if (busyAction) return;
    setActionError(null);
    setBusyAction("cart");
    const result = addToCart(product.id);
    if (!result.ok) {
      setActionError(result.message ?? "Unable to add this subject to cart.");
    }
    setBusyAction(null);
  };

  return (
    <div className="cyber-panel border-[#FF8A24]/30 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-[#FFAA45]">
          Complete Subject Suggestion
        </p>
        <ExamHighlightBadge label="EXAM-FOCUSED PREPARATION" />
      </div>
      <div className="mt-2.5 flex items-baseline gap-2.5">
        <span className="type-price-lg font-mono font-bold text-[#FFAA45]">
          {formatINR(product.price)}
        </span>
        <span className="font-mono text-xs text-[#B8C3D9]">one-time</span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[#B8C3D9]">
        Includes <strong>both</strong> the Complete Subject Suggestion PDF with answers
        and a separate <strong className="text-emerald-300">FREE Micro Suggestion PDF</strong>{" "}
        (4–5 page condensed revision notes). Delivered via email after UPI verification.
      </p>

      {!product.isAvailable && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>
            {product.pdfStatus === "DISABLED"
              ? "This subject PDF is currently disabled pending verification."
              : "This subject's final PDF is pending owner verification. Submitting through checkout places a manual verification order using the same Semester 7 workflow."}
          </span>
        </div>
      )}

      <div className="mt-5 space-y-2.5">
        {!product.isOrderable ? (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="flex min-h-[48px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/85 px-6 py-3 font-display text-xs uppercase tracking-wider text-slate-400"
          >
            <Lock className="h-4 w-4" /> Disabled
          </button>
        ) : coveredByPkg ? (
          <Link
            href="/cart"
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-violet-electric/45 bg-violet-electric/15 px-6 py-3 font-display text-xs uppercase tracking-wider text-violet-neon transition-colors hover:bg-violet-electric/25"
          >
            <Check className="h-4 w-4" /> Covered by Package in Cart
          </Link>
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
                  <Zap className="h-4 w-4" /> Buy Now — {formatINR(product.price)} (+ FREE Micro)
                </>
              )}
            </button>
            {inCart ? (
              <Link href="/cart" className="cyber-btn-secondary min-h-[46px] w-full">
                <Check className="h-4 w-4" /> View in Cart{" "}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleAddToCart}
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
                    <ShoppingBag className="h-4 w-4" /> Add to Cart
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
          href={`/domains/${product.domainId}/${product.semester}`}
          className="block rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2.5 text-center font-mono text-xs uppercase tracking-wider text-steel-200 transition-colors hover:border-cyan-neon/40 hover:text-cyan-neon"
        >
          View All {product.department} Sem {product.semester} Subjects
        </Link>
      </div>
    </div>
  );
}
