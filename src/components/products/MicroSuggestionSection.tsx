"use client";

import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Gift,
  Layers,
  Loader2,
  Maximize2,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { PRICING } from "@/config/site";
import { useCart } from "@/hooks/useCart";
import { formatINR } from "@/lib/pricing";
import { PdfCanvasViewer } from "@/components/ui/PdfCanvasViewer";
import { PdfPreviewModal } from "@/components/products/PdfPreviewModal";
import type { IndividualProduct, MicroSuggestionProduct } from "@/types/product";

const MICRO_PAGE_LABELS = ["Overview", "Q&A & Rules", "Unit Outlines", "Revision"] as const;

export function MicroSuggestionSection({
  product,
  completeProduct,
}: {
  product: MicroSuggestionProduct;
  completeProduct?: IndividualProduct;
}) {
  const router = useRouter();
  const { buyNow } = useCart();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalPage, setModalPage] = useState(1);
  const [modalMode, setModalMode] = useState<"single" | "scroll">("single");
  const [inlinePage, setInlinePage] = useState(1);
  const [numPages, setNumPages] = useState(4);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const safeTotal = Math.max(1, numPages);
  const downloadName = `${product.slug}-sample.pdf`;

  const openModal = (page = 1, mode: "single" | "scroll" = "single") => {
    setModalPage(page);
    setModalMode(mode);
    setModalOpen(true);
  };

  const handleBuyBundle = () => {
    if (!completeProduct || busy) return;
    setError(null);
    setBusy(true);
    const result = buyNow(completeProduct.id);
    if (result.ok && result.goToCheckout) {
      router.push("/checkout");
    } else {
      setError(result.message ?? "Unable to proceed to checkout.");
      setBusy(false);
    }
  };

  return (
    <section
      id="micro-suggestion-preview"
      aria-labelledby="micro-suggestion-heading"
      className="mt-8 scroll-mt-24 sm:mt-10"
    >
      <div className="relative overflow-hidden rounded-2xl border border-[#20D9FF]/35 bg-gradient-to-br from-[#071428] via-[#090D18] to-[#0a1326] p-4 shadow-glass sm:rounded-3xl sm:p-8">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#20D9FF] via-[#34d399] to-[#818CF8]"
        />

        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          {/* Left: FREE Inclusion Details */}
          <div className="min-w-0 space-y-4 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-300 sm:text-[11px]">
                <Gift className="h-3.5 w-3.5" /> FREE WITH ₹{PRICING.INDIVIDUAL_SUBJECT_PRICE} PURCHASE
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#20D9FF]/45 bg-[#20D9FF]/10 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#20D9FF]">
                <Layers className="h-3 w-3" /> SAMPLE PREVIEW
              </span>
            </div>

            <div>
              <h2
                id="micro-suggestion-heading"
                className="type-h2 font-display font-bold uppercase tracking-wide text-[#F5F7FF]"
              >
                FREE Micro Suggestion{" "}
                <span className="text-emerald-300">Included</span>
              </h2>
              <p className="mt-1 font-mono text-xs font-semibold uppercase tracking-wider text-[#7dd3fc]">
                4–5 Pages Condensed Revision Notes • Not Sold Separately
              </p>
              <p className="type-lead mt-2 text-[#C4CEE0]">
                Automatically included FREE when you purchase{" "}
                <strong className="text-white">
                  {product.paperName} ({product.paperCode})
                </strong>{" "}
                Complete Subject Suggestion ({formatINR(PRICING.INDIVIDUAL_SUBJECT_PRICE)})
                or the Complete Semester Bundle ({formatINR(PRICING.COMPLETE_PACKAGE_PRICE)}).
              </p>
            </div>

            <ul className="space-y-1.5 rounded-2xl border border-white/15 bg-[#050914]/85 p-3.5 text-xs text-[#E2E8F0] sm:p-4 sm:text-sm">
              {product.scopeNotes.map((note) => (
                <li key={note} className="flex items-start gap-2">
                  <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#20D9FF]" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>

            <p className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-100">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>
                Clearly labelled <strong>Sample Preview</strong> of the separate{" "}
                <strong>FREE Micro Suggestion PDF</strong> — never substituted with the
                Complete Subject Suggestion PDF.
              </span>
            </p>

            {/* Quick-jump chips */}
            <div className="flex flex-wrap gap-1.5">
              {MICRO_PAGE_LABELS.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => openModal(idx + 1, "single")}
                  className="min-h-[34px] touch-manipulation rounded-lg border border-white/20 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#E2E8F0] transition-colors hover:border-[#20D9FF] hover:text-[#20D9FF]"
                >
                  {idx + 1}. {label}
                </button>
              ))}
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap">
              {completeProduct && (
                <button
                  type="button"
                  onClick={handleBuyBundle}
                  disabled={busy}
                  className="exam-btn-orange min-h-[46px] touch-manipulation px-5 text-xs"
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Opening...
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4" /> Buy Complete + FREE Micro —{" "}
                      {formatINR(PRICING.INDIVIDUAL_SUBJECT_PRICE)}
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => openModal(inlinePage, "single")}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-[#20D9FF]/45 bg-[#20D9FF]/10 px-4 font-mono text-xs font-bold uppercase text-[#7dd3fc] transition-colors hover:border-[#20D9FF] hover:text-white"
              >
                <Eye className="h-4 w-4" /> Preview FREE Micro PDF
              </button>
            </div>

            {error && (
              <p role="alert" className="flex items-center gap-1.5 text-xs text-rose-300">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {error}
              </p>
            )}
          </div>

          {/* Right: Live Academic Micro Suggestion Canvas Preview */}
          <div className="min-w-0 lg:col-span-6">
            <div className="mx-auto w-full max-w-[440px] overflow-hidden rounded-2xl border border-[#20D9FF]/35 bg-[#060d1f] shadow-[0_22px_56px_rgba(0,0,0,0.65)]">
              <div className="flex items-center justify-between gap-2 border-b border-white/15 bg-[#081024] px-3 py-2">
                <span className="truncate font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  FREE Micro • {product.paperCode} • {inlinePage}/{safeTotal}
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
                  <a
                    href={product.samplePdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open Micro Suggestion sample PDF"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/20 bg-[#040914] text-[#20D9FF] hover:border-[#20D9FF]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={product.samplePdfUrl}
                    download={downloadName}
                    aria-label="Download Micro Suggestion sample PDF"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/20 bg-[#040914] text-white hover:border-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => openModal(inlinePage, "single")}
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-[#20D9FF]/45 bg-[#20D9FF]/15 px-2 font-mono text-[10px] font-bold uppercase text-[#20D9FF] hover:bg-[#20D9FF] hover:text-[#090D18]"
                  >
                    <Maximize2 className="h-3 w-3" /> Zoom
                  </button>
                </div>
              </div>

              <PdfCanvasViewer
                url={product.samplePdfUrl}
                title={`FREE Micro Suggestion Sample Preview — ${product.paperName} (${product.paperCode})`}
                pageNumber={inlinePage}
                zoom={1}
                mode="single"
                onNumPages={setNumPages}
                downloadName={downloadName}
                className="max-h-[68vh]"
                paddingClassName="p-2 sm:p-3"
              />

              <div className="flex items-center justify-between gap-2 border-t border-white/15 bg-[#081024] px-2.5 py-2">
                <button
                  type="button"
                  onClick={() => setInlinePage((p) => Math.max(1, p - 1))}
                  disabled={inlinePage <= 1}
                  aria-label="Previous Micro Suggestion page"
                  className="flex min-h-[38px] min-w-[38px] touch-manipulation items-center justify-center rounded-lg border border-white/15 bg-[#040914] text-white hover:border-[#20D9FF] disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openModal(inlinePage, "scroll")}
                  className="inline-flex min-h-[38px] flex-1 touch-manipulation items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#20D9FF] to-[#38BDF8] px-3 font-mono text-[10px] font-bold uppercase text-[#090D18] transition-opacity hover:opacity-90"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Read All {safeTotal} Micro Pages
                </button>
                <button
                  type="button"
                  onClick={() => setInlinePage((p) => Math.min(safeTotal, p + 1))}
                  disabled={inlinePage >= safeTotal}
                  aria-label="Next Micro Suggestion page"
                  className="flex min-h-[38px] min-w-[38px] touch-manipulation items-center justify-center rounded-lg border border-white/15 bg-[#040914] text-white hover:border-[#20D9FF] disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <PdfPreviewModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        pdfUrl={product.samplePdfUrl}
        title={`${product.paperName} — FREE Micro Suggestion`}
        subtitle={`${product.paperCode} • ${product.department} Sem ${product.semester} • FREE with ₹${PRICING.INDIVIDUAL_SUBJECT_PRICE} Offer`}
        badgeLabel="FREE MICRO • SAMPLE"
        downloadName={downloadName}
        variant="micro"
        initialPage={modalPage}
        initialMode={modalMode}
        pageLabels={MICRO_PAGE_LABELS}
      />
    </section>
  );
}
