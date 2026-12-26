"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Loader2,
  Maximize2,
  Minimize2,
  RotateCcw,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Square,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BRAND } from "@/config/site";
import { useCart } from "@/hooks/useCart";
import { formatINR } from "@/lib/pricing";
import { PdfCanvasViewer } from "@/components/ui/PdfCanvasViewer";
import type { IndividualProduct } from "@/types/product";
import type { SubjectSampleCopy } from "@/types/sample";

const PAGE_LABELS = [
  "Cover",
  "Overview",
  "Short Q&A",
  "Unit 1",
  "Unit 2",
  "Solved",
  "Practice",
  "Revision",
] as const;

const ZOOM_STEPS = [
  { label: "Fit", scale: 1 },
  { label: "115%", scale: 1.15 },
  { label: "135%", scale: 1.35 },
  { label: "160%", scale: 1.6 },
  { label: "200%", scale: 2 },
] as const;

function getPageLabel(pageNum: number): string {
  return PAGE_LABELS[pageNum - 1] ?? `Page ${pageNum}`;
}

export function SampleCopyPreview({
  product,
  sample,
  mode = "section",
}: {
  product: IndividualProduct;
  sample: SubjectSampleCopy;
  mode?: "section" | "button";
}) {
  const router = useRouter();
  const { buyNow, isSubjectCoveredByPackage, hydrated } = useCart();

  const [mounted, setMounted] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"single" | "scroll">("single");
  const [numPages, setNumPages] = useState<number>(8);
  const [currentPage, setCurrentPage] = useState(1);
  const [inlinePage, setInlinePage] = useState(1);
  const [zoomIndex, setZoomIndex] = useState(0); // Fit = 1x
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const zoomOpt = ZOOM_STEPS[zoomIndex] ?? ZOOM_STEPS[0];
  const coveredByPkg = hydrated && isSubjectCoveredByPackage(product.subjectId);
  const samplePdfUrl = `/samples/${product.slug}.pdf`;
  const downloadFileName = `${product.slug}-sample.pdf`;
  const safeTotal = Math.max(1, numPages);
  const pageNumbers = Array.from({ length: safeTotal }, (_, i) => i + 1);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!viewerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setViewerOpen(false);
      } else if (viewMode === "single" && event.key === "ArrowRight") {
        setCurrentPage((p) => Math.min(safeTotal, p + 1));
      } else if (viewMode === "single" && event.key === "ArrowLeft") {
        setCurrentPage((p) => Math.max(1, p - 1));
      }
    };
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("fullscreenchange", onFsChange);
    };
  }, [viewerOpen, viewMode, safeTotal]);

  const openViewer = (initialPage = 1, modeOverride: "single" | "scroll" = "single") => {
    setCurrentPage(Math.max(1, Math.min(safeTotal, initialPage)));
    setViewMode(modeOverride);
    setZoomIndex(0);
    setViewerOpen(true);
  };

  const goToPage = (pageNum: number) => {
    const clamped = Math.max(1, Math.min(safeTotal, pageNum));
    setCurrentPage(clamped);
    if (viewMode === "scroll") {
      // Switching to single ensures instant jump to the chosen page cleanly
      setViewMode("single");
    }
  };

  const closeViewer = async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // Ignore fullscreen exit errors
      }
    }
    setViewerOpen(false);
  };

  const toggleFullscreen = async () => {
    const el = modalRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement && el.requestFullscreen) {
        await el.requestFullscreen();
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      } else {
        setIsFullscreen((v) => !v);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  const handleBuyNow = () => {
    if (buying) return;
    setBuyError(null);
    setBuying(true);
    const result = buyNow(product.id);
    if (result.ok && result.goToCheckout) {
      router.push("/checkout");
    } else {
      setBuyError(result.message ?? "Unable to proceed to checkout. Please try again.");
      setBuying(false);
    }
  };

  const viewerModal = (
    <AnimatePresence>
      {viewerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#030712]/95 p-0 backdrop-blur-md sm:p-3 lg:p-5"
          style={{
            paddingTop: "env(safe-area-inset-top)",
            paddingBottom: "env(safe-area-inset-bottom)",
            paddingLeft: "env(safe-area-inset-left)",
            paddingRight: "env(safe-area-inset-right)",
          }}
          onClick={closeViewer}
        >
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Sample PDF Viewer — ${sample.paperName} (${sample.paperCode})`}
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={(event) => event.stopPropagation()}
            className={`relative flex flex-col overflow-hidden bg-[#060d1f] shadow-[0_30px_90px_rgba(0,0,0,0.85)] ${
              isFullscreen
                ? "h-[100dvh] w-screen rounded-none border-0"
                : "h-full max-h-[100dvh] w-full rounded-none border-0 sm:h-[94dvh] sm:max-w-5xl sm:rounded-2xl sm:border sm:border-[#20D9FF]/35 lg:max-w-6xl"
            }`}
          >
            {/* Colorful top accent stripe */}
            <div
              aria-hidden="true"
              className="h-1 w-full shrink-0 bg-gradient-to-r from-[#FF8A24] via-[#20D9FF] to-[#9875FF]"
            />

            {/* Header Row 1: Title + Page Status + Close */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#081024] px-3 py-2.5 sm:px-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#FF8A24]/45 bg-[#FF8A24]/15 text-[#FFAA45]">
                  <FileText className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-mono text-[11px] font-bold uppercase tracking-wider text-[#FFAA45]">
                    {sample.paperCode} • Page {currentPage} / {safeTotal}
                  </p>
                  <p className="truncate text-xs font-medium text-[#E2E8F0]">
                    {sample.paperName}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                  className="hidden h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#040914] text-[#F5F7FF] transition-colors hover:border-[#9875FF]/60 hover:text-[#d8b4fe] sm:inline-flex"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={closeViewer}
                  aria-label="Close sample viewer"
                  className="flex h-9 w-9 touch-manipulation items-center justify-center rounded-lg border border-white/20 bg-[#040914] text-[#F5F7FF] transition-colors hover:border-rose-400/60 hover:text-rose-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Header Row 2: Touch-friendly Controls (Mode, Zoom, Open, Download) */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-1.5 border-b border-white/15 bg-[#060e20] px-2 py-1.5 sm:gap-2 sm:px-4 sm:py-2">
              {/* View mode toggle: Single Page / Scroll All */}
              <div className="flex items-center rounded-lg border border-white/15 bg-[#040914] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("single")}
                  className={`inline-flex min-h-[32px] touch-manipulation items-center gap-1 rounded-md px-2 font-mono text-[10px] font-bold uppercase transition-colors sm:min-h-[34px] sm:px-2.5 ${
                    viewMode === "single"
                      ? "bg-[#20D9FF]/20 text-[#20D9FF]"
                      : "text-[#B8C3D9] hover:text-white"
                  }`}
                >
                  <Square className="h-3 w-3" /> Page
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("scroll")}
                  className={`inline-flex min-h-[32px] touch-manipulation items-center gap-1 rounded-md px-2 font-mono text-[10px] font-bold uppercase transition-colors sm:min-h-[34px] sm:px-2.5 ${
                    viewMode === "scroll"
                      ? "bg-[#FF8A24]/25 text-[#FFAA45]"
                      : "text-[#B8C3D9] hover:text-white"
                  }`}
                >
                  <ScrollText className="h-3 w-3" /> All
                </button>
              </div>

              {/* Zoom Controls */}
              <div className="flex items-center rounded-lg border border-white/15 bg-[#040914] p-0.5">
                <button
                  type="button"
                  onClick={() => setZoomIndex((i) => Math.max(0, i - 1))}
                  disabled={zoomIndex === 0}
                  aria-label="Zoom out"
                  className="flex h-[32px] w-[30px] touch-manipulation items-center justify-center rounded-md text-[#F5F7FF] transition-colors hover:bg-white/10 hover:text-[#20D9FF] disabled:opacity-35 sm:h-[34px] sm:w-[34px]"
                >
                  <ZoomOut className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
                <span className="min-w-[34px] text-center font-mono text-[10px] font-bold text-[#20D9FF] sm:min-w-[40px] sm:text-[11px]">
                  {zoomOpt.label}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setZoomIndex((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))
                  }
                  disabled={zoomIndex === ZOOM_STEPS.length - 1}
                  aria-label="Zoom in"
                  className="flex h-[32px] w-[30px] touch-manipulation items-center justify-center rounded-md text-[#F5F7FF] transition-colors hover:bg-white/10 hover:text-[#20D9FF] disabled:opacity-35 sm:h-[34px] sm:w-[34px]"
                >
                  <ZoomIn className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
                {zoomIndex !== 0 && (
                  <button
                    type="button"
                    onClick={() => setZoomIndex(0)}
                    aria-label="Reset zoom to fit width"
                    className="flex h-[32px] w-[26px] touch-manipulation items-center justify-center rounded-md text-[#B8C3D9] hover:text-[#FFAA45] sm:h-[34px] sm:w-[30px]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Open & Download Actions */}
              <div className="flex items-center gap-1">
                <a
                  href={samplePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open full A4 sample PDF for ${sample.paperName}`}
                  className="inline-flex min-h-[34px] touch-manipulation items-center gap-1 rounded-lg border border-[#20D9FF]/45 bg-[#20D9FF]/15 px-2 font-mono text-[10px] font-bold uppercase text-[#20D9FF] transition-colors hover:bg-[#20D9FF]/25 sm:px-2.5"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Open</span>
                </a>
                <a
                  href={samplePdfUrl}
                  download={downloadFileName}
                  aria-label={`Download A4 sample PDF for ${sample.paperName}`}
                  className="inline-flex min-h-[34px] touch-manipulation items-center gap-1 rounded-lg border border-[#FF8A24]/55 bg-[#FF8A24]/15 px-2 font-mono text-[10px] font-bold uppercase text-[#FFAA45] transition-colors hover:bg-[#FF8A24]/25 sm:px-2.5"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </a>
              </div>
            </div>

            {/* Real PDF.js Canvas Viewport — fits width cleanly on 320px through 1366px+ */}
            <PdfCanvasViewer
              url={samplePdfUrl}
              title={`${sample.paperName} (${sample.paperCode})`}
              pageNumber={currentPage}
              zoom={zoomOpt.scale}
              mode={viewMode}
              onNumPages={setNumPages}
              onActivePageChange={setCurrentPage}
              downloadName={downloadFileName}
              className="min-h-0 flex-1"
              paddingClassName="p-2 sm:p-4 lg:p-6"
            />

            {/* Touch-friendly Bottom Page Navigation Bar */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-t border-white/15 bg-[#081024] px-2.5 py-2 sm:px-4 sm:py-2.5">
              <button
                type="button"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage <= 1}
                aria-label="Previous page"
                className="inline-flex min-h-[42px] shrink-0 touch-manipulation items-center gap-1 rounded-xl border border-white/15 bg-[#040914] px-3 font-mono text-xs font-bold uppercase text-[#F5F7FF] transition-colors hover:border-[#20D9FF]/60 hover:text-[#20D9FF] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Prev</span>
              </button>

              <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5 [scrollbar-width:none] sm:justify-center [&::-webkit-scrollbar]:hidden">
                {pageNumbers.map((num) => {
                  const active = currentPage === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => goToPage(num)}
                      className={`shrink-0 touch-manipulation rounded-lg border px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase transition-colors ${
                        active
                          ? "border-[#FF8A24] bg-gradient-to-r from-[#FF8A24] to-[#FFAA45] text-[#090D18]"
                          : "border-white/15 bg-[#040914] text-[#B8C3D9] hover:border-[#20D9FF]/50 hover:text-white"
                      }`}
                    >
                      <span className="sm:hidden">{num}</span>
                      <span className="hidden sm:inline">
                        {num}. {getPageLabel(num)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage >= safeTotal}
                aria-label="Next page"
                className="inline-flex min-h-[42px] shrink-0 touch-manipulation items-center gap-1 rounded-xl border border-white/15 bg-[#040914] px-3 font-mono text-xs font-bold uppercase text-[#F5F7FF] transition-colors hover:border-[#20D9FF]/60 hover:text-[#20D9FF] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Subtle Desktop Footer Status */}
            <div className="hidden shrink-0 items-center justify-between border-t border-white/10 bg-[#040914] px-4 py-1.5 font-mono text-[10px] text-[#94A3B8] sm:flex">
              <span>
                {BRAND.name} • {BRAND.signature}
              </span>
              <span className="text-[#FFAA45]">
                {viewMode === "scroll" ? "Continuous Scroll • " : ""}Page {currentPage} of{" "}
                {safeTotal} ({getPageLabel(currentPage)})
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const portalModal = mounted ? createPortal(viewerModal, document.body) : null;

  // Compact button mode for ProductCard
  if (mode === "button") {
    return (
      <>
        <button
          type="button"
          onClick={() => openViewer(1, "single")}
          className="inline-flex min-h-[36px] w-full touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[#FF8A24]/45 bg-[#FF8A24]/10 px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FFAA45] transition-colors hover:border-[#FFAA45] hover:bg-[#FF8A24]/20"
        >
          <Eye className="h-3.5 w-3.5" /> Preview Complete
        </button>
        {portalModal}
      </>
    );
  }

  return (
    <section aria-labelledby="sample-preview-heading" className="mt-8 scroll-mt-24 space-y-5 sm:mt-10 sm:space-y-6">
      <div
        className="relative overflow-hidden rounded-2xl border border-[#FF8A24]/35 p-4 shadow-glass sm:rounded-3xl sm:p-8"
        style={{
          background: `linear-gradient(135deg, ${sample.primaryHex}22 0%, #090D18 52%, ${sample.secondaryHex}1c 100%)`,
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#FF8A24] via-[#20D9FF] to-[#9875FF]"
        />

        <div className="relative grid gap-6 lg:grid-cols-12 lg:items-center">
          {/* Left: Details, TOC Quick-Jump & Actions */}
          <div className="min-w-0 space-y-4 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF8A24]/50 bg-[#FF8A24]/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#FFAA45] sm:px-3.5 sm:py-1.5 sm:text-[11px]">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              SAMPLE COPY • {safeTotal}-PAGE A4 PDF
            </div>

            <div>
              <h2
                id="sample-preview-heading"
                className="type-h2 scroll-mt-24 font-display font-bold uppercase tracking-wide text-[#F5F7FF]"
              >
                PREVIEW SAMPLE{" "}
                <span className="bg-gradient-to-r from-[#FF8A24] via-[#20D9FF] to-[#9875FF] bg-clip-text text-transparent">
                  COPY
                </span>
              </h2>
              <p className="type-lead mt-1.5 text-[#C4CEE0]">
                Preview the exact downloadable {safeTotal}-page colorful A4 booklet for{" "}
                <span className="font-semibold text-[#F5F7FF]">
                  {sample.paperName} ({sample.paperCode})
                </span>{" "}
                before purchasing.
              </p>
            </div>

            <div className="space-y-2 rounded-2xl border border-white/15 bg-[#060b18]/85 p-3.5 text-sm sm:p-4">
              <p className="text-xs text-[#B8C3D9] sm:text-sm">
                <strong className="font-mono text-[11px] uppercase tracking-wider text-[#20D9FF]">
                  Subject:{" "}
                </strong>
                <span className="font-semibold text-[#F5F7FF]">
                  {sample.paperName} ({sample.paperCode}) — {sample.department} Sem{" "}
                  {sample.semester}
                </span>
              </p>
              <p className="flex items-start gap-2 border-t border-white/10 pt-2 text-xs leading-relaxed text-[#ffe4c4]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FFAA45]" />
                <span>
                  Illustrative sample demonstrating our colorful A4 study-booklet format
                  only. Not an official MAKAUT syllabus release; contains no fabricated
                  PYQs or guaranteed exam predictions.
                </span>
              </p>
            </div>

            {/* Direct Page Quick-Jump Chips into the real PDF viewer */}
            <div className="space-y-2">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#B8C3D9]">
                Jump to Any Real PDF Page
              </p>
              <div className="flex flex-wrap gap-1.5">
                {pageNumbers.map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => openViewer(num, "single")}
                    className="min-h-[34px] touch-manipulation rounded-lg border border-white/15 bg-[#050a16]/90 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#C4CEE0] transition-colors hover:border-[#20D9FF]/60 hover:bg-[#20D9FF]/15 hover:text-[#20D9FF]"
                  >
                    {num}. {getPageLabel(num)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:gap-3">
              <button
                type="button"
                onClick={() => openViewer(inlinePage, "single")}
                className="exam-btn-orange min-h-[48px] w-full touch-manipulation px-6 sm:w-auto"
              >
                <Eye className="h-4 w-4" /> Open Full Viewer
              </button>
              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:gap-3">
                <a
                  href={samplePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cyber-btn-secondary min-h-[46px] touch-manipulation whitespace-nowrap px-3 py-2.5 text-[11px] sm:px-4 sm:text-xs"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" /> Open PDF
                </a>
                <a
                  href={samplePdfUrl}
                  download={downloadFileName}
                  className="inline-flex min-h-[46px] touch-manipulation items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/20 bg-navy-900/80 px-3 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.06em] text-[#F5F7FF] transition-colors hover:border-[#FF8A24]/60 hover:text-[#FFAA45] sm:gap-2 sm:px-4 sm:text-xs sm:tracking-[0.08em]"
                >
                  <Download className="h-4 w-4 shrink-0" /> Download
                </a>
              </div>
            </div>
          </div>

          {/* Right: Real Mobile-Fitted PDF.js Canvas Preview Card */}
          <div className="min-w-0 lg:col-span-6">
            <div className="relative mx-auto w-full max-w-[460px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-tr from-[#FF8A24]/20 via-[#20D9FF]/15 to-[#9875FF]/25 blur-2xl sm:-inset-3"
              />

              <div className="relative overflow-hidden rounded-2xl border border-[#20D9FF]/40 bg-[#060d1f] shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
                {/* Preview chrome header */}
                <div className="flex items-center justify-between gap-2 border-b border-white/15 bg-[#081024] px-3 py-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF8A24]" />
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#20D9FF]" />
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#9875FF]" />
                    <span className="ml-1 truncate font-mono text-[10px] font-bold uppercase text-[#E2E8F0]">
                      {sample.paperCode} • {inlinePage} / {safeTotal}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openViewer(inlinePage, "single")}
                    className="inline-flex min-h-[30px] shrink-0 touch-manipulation items-center gap-1 rounded-md border border-[#FF8A24]/50 bg-[#FF8A24]/15 px-2.5 font-mono text-[10px] font-bold uppercase text-[#FFAA45] transition-colors hover:bg-[#FF8A24] hover:text-[#090D18]"
                  >
                    <Maximize2 className="h-3 w-3" /> Zoom
                  </button>
                </div>

                {/* Crisp width-fitted PDF.js canvas */}
                <PdfCanvasViewer
                  url={samplePdfUrl}
                  title={`Sample preview — ${sample.paperName} (${sample.paperCode})`}
                  pageNumber={inlinePage}
                  zoom={1}
                  mode="single"
                  onNumPages={setNumPages}
                  downloadName={downloadFileName}
                  className="max-h-[72vh]"
                  paddingClassName="p-2 sm:p-3"
                />

                {/* Inline touch-friendly pager */}
                <div className="flex items-center justify-between gap-2 border-t border-white/15 bg-[#081024] px-2.5 py-2">
                  <button
                    type="button"
                    onClick={() => setInlinePage((p) => Math.max(1, p - 1))}
                    disabled={inlinePage <= 1}
                    aria-label="Previous sample page"
                    className="flex min-h-[38px] min-w-[38px] touch-manipulation items-center justify-center rounded-lg border border-white/15 bg-[#040914] text-[#F5F7FF] transition-colors hover:border-[#20D9FF] disabled:opacity-35"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => openViewer(inlinePage, "scroll")}
                    className="inline-flex min-h-[38px] flex-1 touch-manipulation items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#FF8A24] to-[#FFAA45] px-3 font-mono text-[10px] font-bold uppercase text-[#090D18] transition-opacity hover:opacity-90"
                  >
                    <BookOpen className="h-3.5 w-3.5" /> Read All {safeTotal} Pages
                  </button>

                  <button
                    type="button"
                    onClick={() => setInlinePage((p) => Math.min(safeTotal, p + 1))}
                    disabled={inlinePage >= safeTotal}
                    aria-label="Next sample page"
                    className="flex min-h-[38px] min-w-[38px] touch-manipulation items-center justify-center rounded-lg border border-white/15 bg-[#040914] text-[#F5F7FF] transition-colors hover:border-[#20D9FF] disabled:opacity-35"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Purchase strip below preview */}
      <div className="cyber-panel flex flex-col justify-between gap-4 border-[#FF8A24]/35 p-4 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#FFAA45]">
            Complete Subject Suggestion — {formatINR(product.price)}
          </p>
          <p className="font-display text-base font-bold uppercase tracking-wide text-[#F5F7FF] sm:text-lg">
            {product.paperName} ({product.paperCode})
          </p>
          <p className="flex items-center gap-1.5 text-xs text-[#B8C3D9]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#20D9FF]" />
            {product.department} • Semester {product.semester} • Manual Email/WhatsApp
            delivery after UPI verification (no public PDF link)
          </p>
          {buyError && (
            <p
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {buyError}
            </p>
          )}
        </div>

        {coveredByPkg ? (
          <Link
            href="/cart"
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl border border-violet-electric/45 bg-violet-electric/15 px-7 py-3 font-display text-xs font-bold uppercase tracking-wider text-violet-neon transition-colors hover:bg-violet-electric/25"
          >
            <Check className="h-4 w-4" /> Covered by Package
          </Link>
        ) : (
          <button
            type="button"
            onClick={handleBuyNow}
            disabled={buying || !product.isOrderable}
            aria-busy={buying}
            className="exam-btn-orange min-h-[48px] w-full shrink-0 px-8 sm:w-auto"
          >
            {buying ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Opening Checkout...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4" /> BUY NOW
              </>
            )}
          </button>
        )}
      </div>

      {portalModal}
    </section>
  );
}
