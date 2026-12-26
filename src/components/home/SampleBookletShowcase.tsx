"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Layers,
  ListChecks,
  RotateCcw,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useMemo, useState } from "react";
import { INDIVIDUAL_PRODUCTS } from "@/data/products";
import { getSampleBySubjectId } from "@/data/samples";
import { PdfCanvasViewer } from "@/components/ui/PdfCanvasViewer";
import { cn } from "@/lib/utils";

const SHOWCASE_SLUGS = [
  "cse-sem-7-pec-cs701b",
  "cse-cs-sem-7-pecicb701a",
  "cse-ai-sem-7-pec-ai701b",
] as const;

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
  { label: "120%", scale: 1.2 },
  { label: "145%", scale: 1.45 },
  { label: "175%", scale: 1.75 },
] as const;

export function SampleBookletShowcase() {
  const items = useMemo(() => {
    return SHOWCASE_SLUGS.map((slug) => {
      const product = INDIVIDUAL_PRODUCTS.find((p) => p.slug === slug);
      const sample = product ? getSampleBySubjectId(product.subjectId) : undefined;
      return product && sample ? { product, sample } : null;
    }).filter((x): x is NonNullable<typeof x> => x !== null);
  }, []);

  const [subjectIdx, setSubjectIdx] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(8);
  const [zoomIdx, setZoomIdx] = useState(0);

  if (items.length === 0) return null;

  const current = items[subjectIdx] ?? items[0];
  const { product, sample } = current;
  const samplePdfUrl = `/samples/${product.slug}.pdf`;
  const downloadFileName = `${product.slug}-sample.pdf`;
  const zoomOpt = ZOOM_STEPS[zoomIdx] ?? ZOOM_STEPS[0];
  const safeTotal = Math.max(1, numPages);
  const activeLabel = PAGE_LABELS[pageNum - 1] ?? `Page ${pageNum}`;
  const pageNumbers = Array.from({ length: safeTotal }, (_, i) => i + 1);

  const goPage = (next: number) => {
    const clamped = Math.max(1, Math.min(safeTotal, next));
    setPageNum(clamped);
  };

  const selectSubject = (idx: number) => {
    if (idx === subjectIdx) return;
    setSubjectIdx(idx);
    setPageNum(1);
    setZoomIdx(0);
  };

  return (
    <section
      aria-labelledby="sample-showcase-heading"
      className="mx-auto max-w-7xl scroll-mt-24 px-3 sm:px-6 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-2xl border border-[#20D9FF]/35 bg-gradient-to-br from-[#070f26] via-[#090D18] to-[#0f0c24] p-4 shadow-glass sm:rounded-3xl sm:p-9 lg:p-11">
        {/* Vibrant orange / cyan / violet top rule */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#FF8A24] via-[#20D9FF] to-[#9875FF]"
        />

        {/* Ambient colorful glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-[#FF8A24]/15 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 bottom-1/4 h-72 w-72 rounded-full bg-[#20D9FF]/15 blur-[110px]"
        />

        <div className="relative grid items-start gap-7 lg:grid-cols-12 lg:items-center lg:gap-10">
          {/* Left Column: Copy, Subject Switcher & CTAs */}
          <div className="min-w-0 space-y-5 sm:space-y-6 lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FF8A24]/50 bg-[#FF8A24]/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#FFAA45] sm:px-3.5 sm:py-1.5 sm:text-[11px]">
                <Sparkles className="h-3.5 w-3.5" /> Real {safeTotal}-Page A4 Sample PDF
              </span>
              <h2
                id="sample-showcase-heading"
                className="type-h2 mt-3.5 scroll-mt-24 break-words font-display font-extrabold tracking-wide text-[#F5F7FF] sm:mt-4"
              >
                Explore a Sample{" "}
                <span className="bg-gradient-to-r from-[#FF8A24] via-[#20D9FF] to-[#9875FF] bg-clip-text text-transparent">
                  Before You Start
                </span>
              </h2>
              <p className="type-lead mt-2.5 max-w-xl text-[#C4CEE0] sm:mt-3">
                Get a real preview of our exam-oriented study material before choosing
                your subject. Every page rendered below comes directly from the
                downloadable colorful A4 PDF.
              </p>
            </div>

            {/* Verified Subject Selector Pills */}
            <div className="space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B8C3D9] sm:text-[11px]">
                Choose Verified Subject PDF
              </p>
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                {items.map((entry, idx) => {
                  const active = idx === subjectIdx;
                  return (
                    <button
                      key={entry.product.id}
                      type="button"
                      onClick={() => selectSubject(idx)}
                      className={cn(
                        "min-h-[44px] w-full touch-manipulation rounded-xl border px-3.5 py-2.5 text-left font-mono text-xs font-semibold leading-snug transition-all duration-200 sm:w-auto",
                        active
                          ? "border-[#FF8A24] bg-gradient-to-r from-[#FF8A24]/20 via-[#20D9FF]/15 to-[#9875FF]/15 text-[#F5F7FF] shadow-[0_0_20px_rgba(255,138,36,0.22)]"
                          : "border-white/15 bg-[#050914]/80 text-[#B8C3D9] hover:border-[#20D9FF]/50 hover:text-white"
                      )}
                    >
                      <span
                        className={cn(
                          "font-bold",
                          active ? "text-[#FFAA45]" : "text-[#20D9FF]"
                        )}
                      >
                        {entry.product.department}
                      </span>{" "}
                      • {entry.product.paperName}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* What's Inside Highlights */}
            <ul className="grid grid-cols-1 gap-2 text-xs min-[400px]:grid-cols-2 sm:gap-2.5 sm:text-sm">
              {[
                {
                  icon: BookOpen,
                  label: "Colorful 8-Page A4 Layout",
                  color: "text-[#FFAA45]",
                },
                {
                  icon: FileText,
                  label: "2M / 4M / 10M Q&A",
                  color: "text-[#20D9FF]",
                },
                {
                  icon: Layers,
                  label: "Labeled Vector Diagrams",
                  color: "text-[#d8b4fe]",
                },
                {
                  icon: ListChecks,
                  label: "Solved & Quick Revision",
                  color: "text-[#34d399]",
                },
              ].map(({ icon: Icon, label, color }) => (
                <li
                  key={label}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#050914]/75 px-3 py-2.5 text-[#E2E8F0]"
                >
                  <Icon className={cn("h-4 w-4 shrink-0", color)} />
                  <span className="min-w-0 leading-snug">{label}</span>
                </li>
              ))}
            </ul>

            {/* CTAs */}
            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:gap-3">
              <a
                href={samplePdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="exam-btn-orange min-h-[48px] w-full touch-manipulation px-6 sm:w-auto"
              >
                <ExternalLink className="h-4 w-4" /> Explore Sample
              </a>
              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:gap-3">
                <Link
                  href="/subjects"
                  className="cyber-btn-secondary min-h-[46px] touch-manipulation px-4 text-xs sm:px-6"
                >
                  Subjects <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={samplePdfUrl}
                  download={downloadFileName}
                  className="inline-flex min-h-[46px] touch-manipulation items-center justify-center gap-2 rounded-xl border border-[#20D9FF]/35 bg-[#081228] px-4 font-mono text-xs font-semibold uppercase tracking-wider text-[#20D9FF] transition-colors hover:border-[#20D9FF] hover:bg-[#20D9FF]/15"
                >
                  <Download className="h-4 w-4" /> PDF
                </a>
              </div>
            </div>

            <p className="font-mono text-[11px] leading-relaxed text-[#B8C3D9]">
              Selected:{" "}
              <span className="text-[#F5F7FF]">
                {product.department} • Sem {product.semester} • {product.paperCode}
              </span>{" "}
              — Illustrative sample copy only (paid full PDFs are never hosted at public
              URLs).
            </p>
          </div>

          {/* Right Column: Mobile-Responsive High-DPI PDF.js Canvas Preview */}
          <div className="min-w-0 lg:col-span-7">
            <motion.div
              key={product.slug}
              initial={{ opacity: 0.75, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="relative mx-auto w-full max-w-[540px]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-tr from-[#FF8A24]/20 via-[#20D9FF]/15 to-[#9875FF]/25 blur-2xl sm:-inset-3"
              />

              <div className="relative overflow-hidden rounded-2xl border border-[#20D9FF]/40 bg-[#060d1f] shadow-[0_26px_68px_rgba(0,0,0,0.72)]">
                {/* Viewer Chrome Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-[#081024] px-2.5 py-2 sm:px-4 sm:py-2.5">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF8A24]" />
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#20D9FF]" />
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#9875FF]" />
                    <span className="ml-1 truncate font-mono text-[10px] font-bold uppercase tracking-wider text-[#F5F7FF]">
                      {sample.paperCode} • {pageNum}/{safeTotal}
                      <span className="hidden sm:inline"> ({activeLabel})</span>
                    </span>
                  </div>

                  {/* Zoom & Open Controls */}
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setZoomIdx((i) => Math.max(0, i - 1))}
                      disabled={zoomIdx === 0}
                      aria-label="Zoom out preview"
                      className="flex h-8 w-8 touch-manipulation items-center justify-center rounded-md border border-white/10 bg-[#040914] text-[#E2E8F0] transition-colors hover:border-[#20D9FF]/50 hover:text-[#20D9FF] disabled:opacity-35"
                    >
                      <ZoomOut className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[36px] text-center font-mono text-[10px] font-bold text-[#20D9FF]">
                      {zoomOpt.label}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setZoomIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))
                      }
                      disabled={zoomIdx === ZOOM_STEPS.length - 1}
                      aria-label="Zoom in preview"
                      className="flex h-8 w-8 touch-manipulation items-center justify-center rounded-md border border-white/10 bg-[#040914] text-[#E2E8F0] transition-colors hover:border-[#20D9FF]/50 hover:text-[#20D9FF] disabled:opacity-35"
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                    </button>
                    {zoomIdx !== 0 && (
                      <button
                        type="button"
                        onClick={() => setZoomIdx(0)}
                        aria-label="Reset preview zoom"
                        className="flex h-8 w-8 touch-manipulation items-center justify-center rounded-md border border-white/10 bg-[#040914] text-[#B8C3D9] hover:text-[#FFAA45]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <a
                      href={samplePdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open full PDF in new tab"
                      className="ml-0.5 inline-flex h-8 touch-manipulation items-center gap-1 rounded-md border border-[#FF8A24]/50 bg-[#FF8A24]/15 px-2 font-mono text-[10px] font-bold uppercase text-[#FFAA45] transition-colors hover:bg-[#FF8A24] hover:text-[#090D18]"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span className="hidden sm:inline">Open</span>
                    </a>
                  </div>
                </div>

                {/* Actual Colorful PDF rendered cleanly at exact viewport width */}
                <PdfCanvasViewer
                  url={samplePdfUrl}
                  title={`SuggestionHub Actual Sample PDF — ${sample.paperName} (${sample.paperCode})`}
                  pageNumber={pageNum}
                  zoom={zoomOpt.scale}
                  mode="single"
                  onNumPages={setNumPages}
                  downloadName={downloadFileName}
                  className="max-h-[75vh] sm:max-h-[680px]"
                  paddingClassName="p-2 sm:p-3.5"
                />

                {/* Touch-friendly Page Navigation Strip */}
                <div className="flex items-center justify-between gap-2 border-t border-white/15 bg-[#081024] px-2.5 py-2 sm:px-3.5 sm:py-2.5">
                  <button
                    type="button"
                    onClick={() => goPage(pageNum - 1)}
                    disabled={pageNum <= 1}
                    aria-label="Previous PDF page"
                    className="flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-lg border border-white/15 bg-[#040914] text-[#F5F7FF] transition-colors hover:border-[#20D9FF] hover:text-[#20D9FF] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-0.5 [scrollbar-width:none] sm:justify-center [&::-webkit-scrollbar]:hidden">
                    {pageNumbers.map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => goPage(num)}
                        className={cn(
                          "shrink-0 touch-manipulation rounded-lg border px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase transition-colors",
                          pageNum === num
                            ? "border-[#FF8A24] bg-gradient-to-r from-[#FF8A24] to-[#FFAA45] text-[#090D18]"
                            : "border-white/15 bg-[#040914] text-[#B8C3D9] hover:border-[#20D9FF]/50 hover:text-white"
                        )}
                      >
                        <span className="sm:hidden">{num}</span>
                        <span className="hidden sm:inline">
                          {num}. {PAGE_LABELS[num - 1] ?? `P${num}`}
                        </span>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => goPage(pageNum + 1)}
                    disabled={pageNum >= safeTotal}
                    aria-label="Next PDF page"
                    className="flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-lg border border-white/15 bg-[#040914] text-[#F5F7FF] transition-colors hover:border-[#20D9FF] hover:text-[#20D9FF] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
