"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useState } from "react";
import { AlertCircle, Check, Eye, Loader2, Lock, ShoppingBag, Zap } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { formatINR } from "@/lib/pricing";
import type { IndividualProduct } from "@/types/product";
import { AvailabilityBadge } from "@/components/ui/AvailabilityBadge";
import { ExamHighlightBadge } from "@/components/ui/ExamHighlightBadge";
import { SubjectIllustration } from "@/components/subjects/SubjectIllustration";
import { SampleCopyPreview } from "@/components/products/SampleCopyPreview";
import { TiltCard } from "@/components/ui/TiltCard";
import { getSampleBySubjectId } from "@/data/samples";

interface SubjectTheme {
  accentBar: string;
  hoverBorder: string;
  codePill: string;
}

function getSubjectTheme(paperCode: string, paperName: string): SubjectTheme {
  const code = paperCode.toUpperCase();
  const name = paperName.toLowerCase();

  // Cloud Computing — Electric Blue + Cyan
  if (code === "PEC-CS701B" || name.includes("cloud computing")) {
    return {
      accentBar: "from-[#3b82f6] via-[#20D9FF] to-[#3b82f6]",
      hoverBorder: "hover:border-[#20D9FF]/65 hover:shadow-[0_0_26px_rgba(32,217,255,0.28)]",
      codePill: "border-[#3b82f6]/55 bg-[#3b82f6]/15 text-[#7cc4ff]",
    };
  }
  // Cyber Security — Orange + Red
  if (code === "PEC-CS702E" || name === "cyber security") {
    return {
      accentBar: "from-[#FF8A24] via-[#ef4444] to-[#FF8A24]",
      hoverBorder: "hover:border-[#FF8A24]/65 hover:shadow-[0_0_26px_rgba(244,63,94,0.26)]",
      codePill: "border-[#f43f5e]/55 bg-[#f43f5e]/15 text-[#ff9bb0]",
    };
  }
  // Multimedia Systems — Purple + Pink
  if (code === "OECCS701B" || name.includes("multimedia")) {
    return {
      accentBar: "from-[#a855f7] via-[#ec4899] to-[#a855f7]",
      hoverBorder: "hover:border-[#ec4899]/60 hover:shadow-[0_0_26px_rgba(236,72,153,0.26)]",
      codePill: "border-[#ec4899]/50 bg-[#a855f7]/15 text-[#f0abfc]",
    };
  }
  // Project Management and Entrepreneurship — Orange + Gold
  if (code === "HSMC701" || name.includes("project management")) {
    return {
      accentBar: "from-[#FF8A24] via-[#FFC15A] to-[#FF8A24]",
      hoverBorder: "hover:border-[#FFC15A]/65 hover:shadow-[0_0_26px_rgba(255,138,36,0.3)]",
      codePill: "border-[#FF8A24]/55 bg-[#FF8A24]/15 text-[#FFC15A]",
    };
  }
  // Digital Forensics — Emerald + Cyan
  if (code === "PECICB701A" || name.includes("digital forensics")) {
    return {
      accentBar: "from-[#25D6A2] via-[#20D9FF] to-[#25D6A2]",
      hoverBorder: "hover:border-[#25D6A2]/65 hover:shadow-[0_0_26px_rgba(37,214,162,0.28)]",
      codePill: "border-[#25D6A2]/55 bg-[#25D6A2]/15 text-[#6ef0c8]",
    };
  }
  // Malware Analysis — Crimson + Violet
  if (code === "PECICB702B" || name.includes("malware")) {
    return {
      accentBar: "from-[#e11d48] via-[#9875FF] to-[#e11d48]",
      hoverBorder: "hover:border-[#e11d48]/60 hover:shadow-[0_0_26px_rgba(225,29,72,0.26)]",
      codePill: "border-[#e11d48]/50 bg-[#9875FF]/15 text-[#fda4af]",
    };
  }
  // Soft Skill and Interpersonal Communication — Teal + Blue
  if (code === "OECICB701A" || name.includes("soft skill")) {
    return {
      accentBar: "from-[#14b8a6] via-[#3b82f6] to-[#14b8a6]",
      hoverBorder: "hover:border-[#14b8a6]/65 hover:shadow-[0_0_26px_rgba(20,184,166,0.28)]",
      codePill: "border-[#14b8a6]/55 bg-[#14b8a6]/15 text-[#5eead4]",
    };
  }
  return {
    accentBar: "from-[#20D9FF] via-[#9875FF] to-[#20D9FF]",
    hoverBorder: "hover:border-[#9875FF]/60 hover:shadow-neon-violet",
    codePill: "border-[#20D9FF]/45 bg-[#20D9FF]/10 text-[#20D9FF]",
  };
}

export function ProductCard({ product }: { product: IndividualProduct }) {
  const router = useRouter();
  const prefersReduced = usePrefersReducedMotion();
  const { addToCart, buyNow, isInCart, isSubjectCoveredByPackage, hydrated } = useCart();
  const [busyAction, setBusyAction] = useState<"buy" | "cart" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const theme = getSubjectTheme(product.paperCode, product.paperName);

  const inCart = hydrated && isInCart(product.id);
  const coveredByPackage = hydrated && isSubjectCoveredByPackage(product.subjectId);
  const sample = getSampleBySubjectId(product.subjectId);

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
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="h-full"
    >
      <TiltCard maxTilt={4.5} className="h-full">
        <article
          className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-[#090D18]/90 p-4 shadow-glass backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 sm:p-5 ${theme.hoverBorder}`}
        >
          {/* Subject-specific animated top accent beam */}
          <div
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r opacity-85 transition-opacity group-hover:opacity-100 ${theme.accentBar}`}
          />
      <div>
        {/* Unique subject-relevant illustration with subtle hover depth */}
        <Link
          href={`/products/${product.slug}`}
          className="block transition-transform duration-300 group-hover:scale-[1.015] focus:outline-none"
        >
          <SubjectIllustration
            paperCode={product.paperCode}
            paperName={product.paperName}
            domainId={product.domainId}
            paperType={product.paperType}
          />
        </Link>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded-md border px-2.5 py-0.5 font-mono text-xs font-bold tracking-wider ${theme.codePill}`}
            >
              {product.paperCode}
            </span>
            <span className="rounded-md border border-white/15 bg-navy-900/85 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-[#F5F7FF]">
              {product.department}
            </span>
            <span className="rounded-md border border-white/15 bg-navy-900/85 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-[#B8C3D9]">
              Sem {product.semester}
            </span>
          </div>
          <AvailabilityBadge
            available={product.isAvailable}
            label={product.isAvailable ? "PDF Ready" : "PDF Pending"}
          />
        </div>

        <div className="mt-2.5">
          <ExamHighlightBadge label="EXAM-FOCUSED PREPARATION" />
        </div>

        <Link href={`/products/${product.slug}`} className="block focus:outline-none">
          <h3 className="type-h3 mt-2.5 font-display font-bold leading-snug tracking-wide text-[#F5F7FF] transition-colors group-hover:text-[#FFAA45]">
            {product.paperName}
          </h3>
        </Link>

        <p className="mt-2 text-sm leading-relaxed text-[#B8C3D9]">
          {product.isAvailable
            ? "Subject suggestion PDF delivered manually via Email or WhatsApp after UPI verification."
            : "Order request open. PDF is pending publication and delivered manually after verification."}
        </p>
      </div>

      <div className="mt-4 border-t border-white/15 pt-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="block font-mono text-[11px] uppercase tracking-wider text-[#B8C3D9]">
              Subject Price
            </span>
            <span className="type-price font-mono font-bold text-[#FFAA45]">
              {formatINR(product.price)}
            </span>
          </div>
          <Link
            href={`/products/${product.slug}`}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/20 bg-white/[0.05] px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-[#F5F7FF] transition-colors hover:border-[#FF8A24]/60 hover:text-[#FFAA45]"
          >
            <Eye className="h-3.5 w-3.5" /> Details
          </Link>
        </div>

        {/* Buy Now + Add to Cart action row */}
        <div className="mt-3.5 grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
          {!product.isOrderable ? (
            <>
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="inline-flex min-h-[44px] cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2.5 font-display text-xs uppercase tracking-wider text-slate-400"
              >
                <Lock className="h-4 w-4" /> Unavailable
              </button>
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="inline-flex min-h-[44px] cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2.5 font-display text-xs uppercase tracking-wider text-slate-500"
              >
                <ShoppingBag className="h-4 w-4" /> Coming Soon
              </button>
            </>
          ) : coveredByPackage ? (
            <Link
              href="/cart"
              className="col-span-full inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-violet-electric/45 bg-violet-electric/15 px-4 py-2.5 font-display text-xs uppercase tracking-wider text-violet-neon transition-colors hover:bg-violet-electric/25"
            >
              <Check className="h-4 w-4" /> Included in Your Package
            </Link>
          ) : (
            <>
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={busyAction !== null}
                aria-busy={busyAction === "buy"}
                className="exam-btn-orange min-h-[44px] px-3 py-2.5 text-xs"
              >
                {busyAction === "buy" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Opening...
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4" /> Buy Now
                  </>
                )}
              </button>
              {inCart ? (
                <Link
                  href="/cart"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-3 py-2.5 font-display text-xs uppercase tracking-wider text-emerald-200 transition-colors hover:bg-emerald-500/25"
                >
                  <Check className="h-4 w-4" /> In Cart
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={busyAction !== null}
                  aria-busy={busyAction === "cart"}
                  className="cyber-btn-secondary min-h-[44px] px-3 py-2.5 text-xs"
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
        </div>

        {sample && (
          <SampleCopyPreview product={product} sample={sample} mode="button" />
        )}

        {actionError && (
          <p
            role="alert"
            className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-2 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
            <span>{actionError}</span>
          </p>
        )}
      </div>
        </article>
      </TiltCard>
    </motion.div>
  );
}
