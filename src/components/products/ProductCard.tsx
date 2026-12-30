"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useState } from "react";
import {
  AlertCircle,
  Check,
  Eye,
  Gift,
  Layers,
  Loader2,
  Lock,
  ShoppingBag,
  Sparkles,
  Zap,
} from "lucide-react";
import { PRICING } from "@/config/site";
import { useCart } from "@/hooks/useCart";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { formatINR } from "@/lib/pricing";
import type { IndividualProduct } from "@/types/product";
import { AvailabilityBadge } from "@/components/ui/AvailabilityBadge";
import { ExamHighlightBadge } from "@/components/ui/ExamHighlightBadge";
import { SubjectIllustration } from "@/components/subjects/SubjectIllustration";
import { SampleCopyPreview } from "@/components/products/SampleCopyPreview";
import { GeneratedSubjectPdfPreview } from "@/components/products/GeneratedSubjectPdfPreview";
import { getGeneratedSubjectPreviewUrl } from "@/data/generated-subject-previews";
import { PdfPreviewModal } from "@/components/products/PdfPreviewModal";
import { TiltCard } from "@/components/ui/TiltCard";
import { getMicroSuggestionBySubjectId } from "@/data/micro-suggestion";
import { getSampleBySubjectId } from "@/data/samples";

const MICRO_PAGE_LABELS = ["Overview", "Q&A & Rules", "Unit Outlines", "Revision"] as const;

interface SubjectTheme {
  accentBar: string;
  hoverBorder: string;
  codePill: string;
}

function getSubjectTheme(paperCode: string, paperName: string): SubjectTheme {
  const code = paperCode.toUpperCase();
  const name = paperName.toLowerCase();

  if (code === "PEC-CS701B" || name.includes("cloud computing")) {
    return {
      accentBar: "from-[#3b82f6] via-[#20D9FF] to-[#3b82f6]",
      hoverBorder: "hover:border-[#20D9FF]/65 hover:shadow-[0_0_26px_rgba(32,217,255,0.28)]",
      codePill: "border-[#3b82f6]/55 bg-[#3b82f6]/15 text-[#7cc4ff]",
    };
  }
  if (code === "PEC-CS702E" || name === "cyber security") {
    return {
      accentBar: "from-[#FF8A24] via-[#ef4444] to-[#FF8A24]",
      hoverBorder: "hover:border-[#FF8A24]/65 hover:shadow-[0_0_26px_rgba(244,63,94,0.26)]",
      codePill: "border-[#f43f5e]/55 bg-[#f43f5e]/15 text-[#ff9bb0]",
    };
  }
  if (code === "OECCS701B" || name.includes("multimedia")) {
    return {
      accentBar: "from-[#a855f7] via-[#ec4899] to-[#a855f7]",
      hoverBorder: "hover:border-[#ec4899]/60 hover:shadow-[0_0_26px_rgba(236,72,153,0.26)]",
      codePill: "border-[#ec4899]/50 bg-[#a855f7]/15 text-[#f0abfc]",
    };
  }
  if (code === "HSMC701" || name.includes("project management")) {
    return {
      accentBar: "from-[#FF8A24] via-[#FFC15A] to-[#FF8A24]",
      hoverBorder: "hover:border-[#FFC15A]/65 hover:shadow-[0_0_26px_rgba(255,138,36,0.3)]",
      codePill: "border-[#FF8A24]/55 bg-[#FF8A24]/15 text-[#FFC15A]",
    };
  }
  if (code === "PECICB701A" || name.includes("digital forensics")) {
    return {
      accentBar: "from-[#25D6A2] via-[#20D9FF] to-[#25D6A2]",
      hoverBorder: "hover:border-[#25D6A2]/65 hover:shadow-[0_0_26px_rgba(37,214,162,0.28)]",
      codePill: "border-[#25D6A2]/55 bg-[#25D6A2]/15 text-[#6ef0c8]",
    };
  }
  if (code === "PECICB702B" || name.includes("malware")) {
    return {
      accentBar: "from-[#e11d48] via-[#9875FF] to-[#e11d48]",
      hoverBorder: "hover:border-[#e11d48]/60 hover:shadow-[0_0_26px_rgba(225,29,72,0.26)]",
      codePill: "border-[#e11d48]/50 bg-[#9875FF]/15 text-[#fda4af]",
    };
  }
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
  const [microModalOpen, setMicroModalOpen] = useState(false);

  const theme = getSubjectTheme(product.paperCode, product.paperName);
  const sample = getSampleBySubjectId(product.subjectId);
  const microSuggestion = getMicroSuggestionBySubjectId(product.subjectId);
  const generatedPreviewUrl = getGeneratedSubjectPreviewUrl(product.slug);

  const inCartComplete = hydrated && isInCart(product.id);
  const coveredByPackage = hydrated && isSubjectCoveredByPackage(product.subjectId);
  const refPrice =
    PRICING.INDIVIDUAL_REFERENCE_PRICE && PRICING.INDIVIDUAL_REFERENCE_PRICE > product.price
      ? PRICING.INDIVIDUAL_REFERENCE_PRICE
      : null;

  const handleBuy = () => {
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

  const handleAdd = () => {
    if (busyAction) return;
    setActionError(null);
    setBusyAction("cart");
    const result = addToCart(product.id);
    if (!result.ok) {
      setActionError(result.message ?? "Unable to add this item to cart.");
    }
    setBusyAction(null);
  };

  return (
    <motion.div
      initial={prefersReduced ? false : { y: 12 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="h-full"
    >
      <TiltCard maxTilt={3.8} className="h-full">
        <article
          className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-[#090D18]/90 p-4 shadow-glass backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 sm:p-5 ${theme.hoverBorder}`}
        >
          <div
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r opacity-85 transition-opacity group-hover:opacity-100 ${theme.accentBar}`}
          />

          <div>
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
                label={
                  product.pdfStatus === "DISABLED"
                    ? "Disabled"
                    : product.isAvailable
                      ? "PDF Available"
                      : product.isOrderable
                        ? "Order Open"
                        : "Coming Soon"
                }
              />
            </div>

            {(product.courseCategory || product.curriculumSession) && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-steel-300">
                {product.courseCategory && (
                  <span className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5">
                    {product.courseCategory}
                  </span>
                )}
                {product.curriculumSession && (
                  <span className="truncate text-steel-400">
                    {product.curriculumSession}
                  </span>
                )}
              </div>
            )}

            <div className="mt-2.5 flex items-center justify-between gap-2">
              <ExamHighlightBadge label="EXAM-FOCUSED PREPARATION" />
              <Link
                href={`/products/${product.slug}`}
                className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#B8C3D9] transition-colors hover:text-[#20D9FF]"
              >
                <Eye className="h-3 w-3" /> Details
              </Link>
            </div>

            <Link href={`/products/${product.slug}`} className="block focus:outline-none">
              <h3 className="type-h3 mt-2 font-display font-bold leading-snug tracking-wide text-[#F5F7FF] transition-colors group-hover:text-[#FFAA45]">
                {product.paperName}
              </h3>
            </Link>

            {/* Included Offer Breakdown — exact Semester 7 card structure */}
            <div className="mt-3 rounded-xl border border-[#20D9FF]/30 bg-[#071428]/80 p-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#20D9FF]">
                  <Gift className="h-3.5 w-3.5" /> FREE Micro Included
                </span>
                <span className="rounded-full border border-[#16A34A]/65 bg-[#16A34A]/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#22C55E]">
                  2 PDFs in 1
                </span>
              </div>
              <p className="mt-1.5 leading-snug text-[#E2E8F0]">
                Complete Suggestion with Answers +{" "}
                <strong className="text-[#20D9FF]">FREE Micro Notes (4–5 pages)</strong>
              </p>
            </div>
          </div>

          {/* Unified ₹29 Offer Action Section */}
          <div className="mt-4 space-y-2.5 border-t border-white/15 pt-3.5">
            <div className="flex items-end justify-between gap-2">
              <div>
                <span className="flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FFAA45]">
                  <Sparkles className="h-3 w-3" /> Complete Subject Offer
                </span>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span className="type-price font-mono font-bold text-[#FFAA45]">
                    {formatINR(product.price)}
                  </span>
                  {refPrice && (
                    <span className="font-mono text-sm text-steel-400 line-through">
                      {formatINR(refPrice)}
                    </span>
                  )}
                </div>
              </div>
              <span className="rounded-md border border-emerald-400/40 bg-emerald-500/10 px-2 py-1 font-mono text-[10px] font-bold uppercase text-emerald-300">
                + Micro FREE
              </span>
            </div>

            {!product.isOrderable ? (
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="flex min-h-[42px] w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 font-display text-xs uppercase text-slate-400"
              >
                <Lock className="h-3.5 w-3.5" /> Disabled
              </button>
            ) : coveredByPackage ? (
              <Link
                href="/cart"
                className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-violet-electric/45 bg-violet-electric/15 px-3 font-display text-xs uppercase tracking-wider text-violet-neon hover:bg-violet-electric/25"
              >
                <Check className="h-4 w-4" /> Included in Semester Bundle
              </Link>
            ) : (
              <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
                <button
                  type="button"
                  onClick={handleBuy}
                  disabled={busyAction !== null}
                  aria-busy={busyAction === "buy"}
                  className="exam-btn-orange min-h-[42px] px-3 py-2 text-xs"
                >
                  {busyAction === "buy" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Zap className="h-3.5 w-3.5" /> Buy Now — {formatINR(product.price)}
                    </>
                  )}
                </button>

                {inCartComplete ? (
                  <Link
                    href="/cart"
                    className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-3 font-display text-xs font-bold uppercase tracking-wider text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <Check className="h-4 w-4" /> In Cart
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={busyAction !== null}
                    aria-busy={busyAction === "cart"}
                    className="cyber-btn-secondary min-h-[42px] px-3 py-2 text-xs"
                  >
                    {busyAction === "cart" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <ShoppingBag className="h-3.5 w-3.5" /> Add to Cart
                      </>
                    )}
                  </button>
                )}
              </div>
            )}

            {/* Separate Preview Buttons — exact Semester 7 layout on every subject card */}
            <div className="grid grid-cols-1 gap-1.5 min-[380px]:grid-cols-2">
              {microSuggestion ? (
                <button
                  type="button"
                  onClick={() => setMicroModalOpen(true)}
                  className="inline-flex min-h-[36px] touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[#20D9FF]/45 bg-[#20D9FF]/10 px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#7dd3fc] transition-colors hover:border-[#20D9FF] hover:text-white"
                >
                  <Layers className="h-3.5 w-3.5" /> Preview Micro
                </button>
              ) : (
                <Link
                  href={`/products/${product.slug}`}
                  className="inline-flex min-h-[36px] touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[#20D9FF]/45 bg-[#20D9FF]/10 px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#7dd3fc] transition-colors hover:border-[#20D9FF] hover:text-white"
                >
                  <Layers className="h-3.5 w-3.5" /> Subject Info
                </Link>
              )}
              {sample ? (
                <SampleCopyPreview product={product} sample={sample} mode="button" />
              ) : generatedPreviewUrl ? (
                <GeneratedSubjectPdfPreview
                  product={product}
                  pdfUrl={generatedPreviewUrl}
                  mode="button"
                />
              ) : null}
            </div>

            {actionError && (
              <p
                role="alert"
                className="flex items-start gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-2 text-xs text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                <span>{actionError}</span>
              </p>
            )}
          </div>
        </article>
      </TiltCard>

      {microSuggestion && (
        <PdfPreviewModal
          open={microModalOpen}
          onClose={() => setMicroModalOpen(false)}
          pdfUrl={microSuggestion.samplePdfUrl}
          title={`${microSuggestion.paperName} — FREE Micro Suggestion`}
          subtitle={`${microSuggestion.paperCode} • ${microSuggestion.department} Sem ${microSuggestion.semester} • FREE with ₹29 Offer`}
          badgeLabel="FREE MICRO • SAMPLE"
          downloadName={`${microSuggestion.slug}-sample.pdf`}
          variant="micro"
          pageLabels={MICRO_PAGE_LABELS}
        />
      )}
    </motion.div>
  );
}
