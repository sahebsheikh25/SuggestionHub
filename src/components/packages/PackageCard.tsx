"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  Check,
  Eye,
  Info,
  Loader2,
  Lock,
  Package,
  ShoppingBag,
  Zap,
} from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { formatINR } from "@/lib/pricing";
import type { DomainId } from "@/types/academic";
import type { SemesterPackageProduct } from "@/types/product";
import { AvailabilityBadge } from "@/components/ui/AvailabilityBadge";
import { ExamHighlightBadge } from "@/components/ui/ExamHighlightBadge";

const DOMAIN_IMAGES: Record<DomainId, string> = {
  cse: "/assets/images/track-cse.jpg",
  "cse-ai": "/assets/images/track-cse-ai.jpg",
  "cse-cs": "/assets/images/track-cse-cs.jpg",
};

export function PackageCard({ pkg }: { pkg: SemesterPackageProduct }) {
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
    <article className="relative overflow-hidden rounded-2xl border border-violet-electric/40 bg-gradient-to-br from-navy-900/95 via-navy-950/95 to-void shadow-neon-violet transition-all duration-300 hover:border-cyan-neon/55">
      {/* Subtle banner strip */}
      <div className="relative min-h-[6rem] w-full overflow-hidden border-b border-white/10 py-3 sm:h-28 sm:py-0">
        <Image
          src={DOMAIN_IMAGES[pkg.domainId]}
          alt={`${pkg.department} Semester ${pkg.semester} package visual`}
          fill
          sizes="100vw"
          className="object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-void/95 via-navy-950/75 to-void/90"
        />
        <div className="relative flex h-full flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
          <span className="inline-flex max-w-full items-center gap-2 rounded-lg border border-violet-electric/50 bg-obsidian/80 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-violet-neon backdrop-blur-md sm:text-xs">
            <Package className="h-3.5 w-3.5 shrink-0" /> Complete Semester Package
          </span>
          <AvailabilityBadge
            available={pkg.isAvailable}
            label={pkg.isAvailable ? "PDFs Ready" : "PDFs Pending"}
          />
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <div className="mb-2">
          <ExamHighlightBadge label="EXAM-FOCUSED PREPARATION" />
        </div>

        <h3 className="type-h2 break-words font-display font-bold uppercase tracking-wide text-[#F5F7FF]">
          {pkg.title}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-[#B8C3D9] sm:text-[15px]">
          {pkg.description}
        </p>

        {/* Included Subjects Disclosure */}
        <div className="mt-4 min-w-0 rounded-xl border border-white/15 bg-void/75 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-xs uppercase tracking-widest text-[#FFAA45]">
              Included Subjects ({pkg.publishedSubjectsCount}/{pkg.totalSubjects} Published)
            </p>
            <span className="font-mono text-xs text-[#B8C3D9]">
              Individual Total: {formatINR(pkg.individualTotalValue)}
            </span>
          </div>
          <ul className="mt-3 grid min-w-0 gap-2 sm:grid-cols-2">
            {pkg.includedSubjects.map((s) => (
              <li
                key={s.subjectId}
                className="flex min-w-0 items-start justify-between gap-2 overflow-hidden rounded-lg border border-white/10 bg-navy-950/80 px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <span className="block truncate font-mono text-[11px] font-bold text-[#FFAA45]">
                    {s.paperCode}
                  </span>
                  <p className="break-words font-sans text-sm font-medium leading-snug text-[#F5F7FF]">
                    {s.paperName}
                  </p>
                </div>
                <span
                  className={
                    s.isPublished
                      ? "shrink-0 font-mono text-[11px] uppercase text-emerald-300"
                      : "shrink-0 font-mono text-[11px] uppercase text-amber-200"
                  }
                >
                  {s.isPublished ? "Ready" : "Pending"}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Honest savings or pricing note */}
        {pkg.savingsAmount > 0 ? (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-2.5 text-xs leading-relaxed text-emerald-100 sm:text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            <span>
              Individual total is {formatINR(pkg.individualTotalValue)} ({pkg.totalSubjects} × ₹29). Complete package price is {formatINR(pkg.price)} — actual savings of{" "}
              <strong>{formatINR(pkg.savingsAmount)}</strong> ({pkg.savingsPercent}%).
            </span>
          </div>
        ) : (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-sky-400/30 bg-sky-500/10 px-4 py-2.5 text-xs leading-relaxed text-sky-100 sm:text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
            <span>
              Transparent pricing: {pkg.totalSubjects} individual subjects cost{" "}
              <strong>{formatINR(pkg.individualTotalValue)}</strong> ({pkg.totalSubjects} × ₹29), which is{" "}
              <strong>{formatINR(Math.abs(pkg.savingsAmount))} less</strong> than the flat {formatINR(pkg.price)} package price.
            </span>
          </div>
        )}

        <div className="mt-5 flex flex-col gap-4 border-t border-white/15 pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#B8C3D9]">
              Complete Package Price
            </p>
            <div className="flex items-baseline gap-2.5">
              <span className="type-price-lg font-mono font-bold text-[#FFAA45]">
                {formatINR(pkg.price)}
              </span>
              {pkg.savingsAmount > 0 && (
                <span className="font-mono text-sm text-steel-400 line-through">
                  {formatINR(pkg.individualTotalValue)}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Link
              href={`/packages/${pkg.slug}`}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-steel-200 transition-colors hover:border-cyan-neon/45 hover:text-cyan-neon"
            >
              <Eye className="h-4 w-4" /> Details
            </Link>

            {!pkg.isOrderable ? (
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="inline-flex min-h-[44px] cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-2.5 font-display text-xs uppercase tracking-wider text-slate-400"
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
                  className="exam-btn-orange min-h-[44px] px-5 py-2.5 text-xs"
                >
                  {busyAction === "buy" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Opening...
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4" /> Buy Package
                    </>
                  )}
                </button>
                {inCart ? (
                  <Link
                    href="/cart"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-5 py-2.5 font-display text-xs uppercase tracking-wider text-emerald-200 transition-colors hover:bg-emerald-500/25"
                  >
                    <Check className="h-4 w-4" /> Added to Cart
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={handleAddPackage}
                    disabled={busyAction !== null}
                    aria-busy={busyAction === "cart"}
                    className="cyber-btn-secondary min-h-[44px] px-5 py-2.5 text-xs"
                  >
                    {busyAction === "cart" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Adding...
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4" /> Add Package
                      </>
                    )}
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {actionError && (
          <p
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{actionError}</span>
          </p>
        )}
      </div>
    </article>
  );
}
