"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Maximize2,
  Minimize2,
  RotateCcw,
  ScrollText,
  Square,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BRAND } from "@/config/site";
import { PdfCanvasViewer } from "@/components/ui/PdfCanvasViewer";

const ZOOM_STEPS = [
  { label: "Fit", scale: 1 },
  { label: "115%", scale: 1.15 },
  { label: "135%", scale: 1.35 },
  { label: "160%", scale: 1.6 },
  { label: "200%", scale: 2 },
] as const;

export interface PdfPreviewModalProps {
  open: boolean;
  onClose: () => void;
  pdfUrl: string;
  title: string;
  subtitle: string;
  badgeLabel: string;
  downloadName: string;
  variant?: "micro" | "complete";
  initialPage?: number;
  initialMode?: "single" | "scroll";
  pageLabels?: readonly string[];
}

export function PdfPreviewModal({
  open,
  onClose,
  pdfUrl,
  title,
  subtitle,
  badgeLabel,
  downloadName,
  variant = "micro",
  initialPage = 1,
  initialMode = "single",
  pageLabels = [],
}: PdfPreviewModalProps) {
  const [mounted, setMounted] = useState(false);
  const [numPages, setNumPages] = useState(variant === "micro" ? 4 : 8);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [viewMode, setViewMode] = useState<"single" | "scroll">(initialMode);
  const [zoomIndex, setZoomIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  const isMicro = variant === "micro";
  const zoomOpt = ZOOM_STEPS[zoomIndex] ?? ZOOM_STEPS[0];
  const safeTotal = Math.max(1, numPages);
  const pageNumbers = Array.from({ length: safeTotal }, (_, i) => i + 1);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) {
      setCurrentPage(Math.max(1, initialPage));
      setViewMode(initialMode);
      setZoomIndex(0);
    }
  }, [open, initialPage, initialMode, pdfUrl]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (viewMode === "single" && event.key === "ArrowRight") {
        setCurrentPage((p) => Math.min(safeTotal, p + 1));
      } else if (viewMode === "single" && event.key === "ArrowLeft") {
        setCurrentPage((p) => Math.max(1, p - 1));
      }
    };
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("fullscreenchange", onFsChange);
    };
  }, [open, viewMode, safeTotal, onClose]);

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

  const goToPage = (pageNum: number) => {
    setCurrentPage(Math.max(1, Math.min(safeTotal, pageNum)));
    if (viewMode === "scroll") setViewMode("single");
  };

  const getLabel = (num: number) => pageLabels[num - 1] ?? `P${num}`;

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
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
          onClick={onClose}
        >
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${badgeLabel} — ${title}`}
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={(event) => event.stopPropagation()}
            className={`relative flex flex-col overflow-hidden bg-[#060d1f] shadow-[0_30px_90px_rgba(0,0,0,0.85)] ${
              isFullscreen
                ? "h-[100dvh] w-screen rounded-none border-0"
                : `h-full max-h-[100dvh] w-full rounded-none border-0 sm:h-[94dvh] sm:max-w-5xl sm:rounded-2xl sm:border lg:max-w-6xl ${
                    isMicro ? "sm:border-[#20D9FF]/45" : "sm:border-[#20D9FF]/35"
                  }`
            }`}
          >
            {/* Accent bar */}
            <div
              aria-hidden="true"
              className={`h-1 w-full shrink-0 ${
                isMicro
                  ? "bg-gradient-to-r from-[#20D9FF] via-[#38BDF8] to-[#818CF8]"
                  : "bg-gradient-to-r from-[#FF8A24] via-[#20D9FF] to-[#9875FF]"
              }`}
            />

            {/* Header Row 1 */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#081024] px-3 py-2.5 sm:px-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                    isMicro
                      ? "border-[#20D9FF]/45 bg-[#20D9FF]/15 text-[#20D9FF]"
                      : "border-[#FF8A24]/45 bg-[#FF8A24]/15 text-[#FFAA45]"
                  }`}
                >
                  <FileText className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p
                    className={`truncate font-mono text-[11px] font-bold uppercase tracking-wider ${
                      isMicro ? "text-[#20D9FF]" : "text-[#FFAA45]"
                    }`}
                  >
                    {badgeLabel} • Page {currentPage} / {safeTotal}
                  </p>
                  <p className="truncate text-xs font-medium text-[#C4CEE0]">
                    {subtitle}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                  className="hidden h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#040914] text-[#F5F7FF] transition-colors hover:border-[#20D9FF]/60 hover:text-[#20D9FF] sm:inline-flex"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close sample viewer"
                  className="flex h-9 w-9 touch-manipulation items-center justify-center rounded-lg border border-white/20 bg-[#040914] text-[#F5F7FF] transition-colors hover:border-rose-400/60 hover:text-rose-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Header Row 2: Compact Mobile Controls */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-1.5 border-b border-white/15 bg-[#060e20] px-2 py-1.5 sm:gap-2 sm:px-4 sm:py-2">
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
                      ? isMicro
                        ? "bg-[#20D9FF]/25 text-[#20D9FF]"
                        : "bg-[#FF8A24]/25 text-[#FFAA45]"
                      : "text-[#B8C3D9] hover:text-white"
                  }`}
                >
                  <ScrollText className="h-3 w-3" /> All
                </button>
              </div>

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

              <div className="flex items-center gap-1">
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${title} PDF in new tab`}
                  className="inline-flex min-h-[34px] touch-manipulation items-center gap-1 rounded-lg border border-[#20D9FF]/45 bg-[#20D9FF]/15 px-2 font-mono text-[10px] font-bold uppercase text-[#20D9FF] transition-colors hover:bg-[#20D9FF]/25 sm:px-2.5"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Open</span>
                </a>
                <a
                  href={pdfUrl}
                  download={downloadName}
                  aria-label={`Download ${title} sample PDF`}
                  className="inline-flex min-h-[34px] touch-manipulation items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-2 font-mono text-[10px] font-bold uppercase text-[#F5F7FF] transition-colors hover:bg-white/20 sm:px-2.5"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </a>
              </div>
            </div>

            {/* Canvas PDF Renderer */}
            <PdfCanvasViewer
              url={pdfUrl}
              title={title}
              pageNumber={currentPage}
              zoom={zoomOpt.scale}
              mode={viewMode}
              onNumPages={setNumPages}
              onActivePageChange={setCurrentPage}
              downloadName={downloadName}
              className="min-h-0 flex-1"
              paddingClassName="p-2 sm:p-4 lg:p-6"
            />

            {/* Bottom Page Navigation */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-t border-white/15 bg-[#081024] px-2.5 py-2 sm:px-4 sm:py-2.5">
              <button
                type="button"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage <= 1}
                aria-label="Previous page"
                className="inline-flex min-h-[42px] shrink-0 touch-manipulation items-center gap-1 rounded-xl border border-white/15 bg-[#040914] px-3 font-mono text-xs font-bold uppercase text-[#F5F7FF] transition-colors hover:border-[#20D9FF]/60 hover:text-[#20D9FF] disabled:opacity-35"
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
                          ? isMicro
                            ? "border-[#20D9FF] bg-[#20D9FF] text-[#090D18]"
                            : "border-[#FF8A24] bg-gradient-to-r from-[#FF8A24] to-[#FFAA45] text-[#090D18]"
                          : "border-white/15 bg-[#040914] text-[#B8C3D9] hover:border-[#20D9FF]/50 hover:text-white"
                      }`}
                    >
                      <span className="sm:hidden">{num}</span>
                      <span className="hidden sm:inline">
                        {num}. {getLabel(num)}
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
                className="inline-flex min-h-[42px] shrink-0 touch-manipulation items-center gap-1 rounded-xl border border-white/15 bg-[#040914] px-3 font-mono text-xs font-bold uppercase text-[#F5F7FF] transition-colors hover:border-[#20D9FF]/60 hover:text-[#20D9FF] disabled:opacity-35"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="hidden shrink-0 items-center justify-between border-t border-white/10 bg-[#040914] px-4 py-1.5 font-mono text-[10px] text-[#94A3B8] sm:flex">
              <span>
                {BRAND.name} • {BRAND.signature}
              </span>
              <span className={isMicro ? "text-[#20D9FF]" : "text-[#FFAA45]"}>
                {badgeLabel} • Page {currentPage} of {safeTotal}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
