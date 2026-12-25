"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  Lightbulb,
  Loader2,
  Maximize2,
  Minimize2,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BRAND } from "@/config/site";
import { useCart } from "@/hooks/useCart";
import { formatINR } from "@/lib/pricing";
import { ExamHighlightBadge } from "@/components/ui/ExamHighlightBadge";
import type { IndividualProduct } from "@/types/product";
import type { SampleUnit, SubjectSampleCopy } from "@/types/sample";

const TOTAL_PAGES = 4;
const ZOOM_STEPS = [75, 90, 100, 115, 130, 150] as const;

function CoverPage({ sample }: { sample: SubjectSampleCopy }) {
  return (
    <article className="relative flex min-h-[52vh] flex-col justify-between font-sans text-[1em] text-[#F5F7FF]">
      {/* Visible watermark ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF8A24]/55 bg-[#FF8A24]/15 px-3 py-1 text-[0.72em] font-bold uppercase tracking-[0.14em] text-[#FFAA45]">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          SAMPLE COPY — FORMAT DEMONSTRATION
        </span>
        <span className="font-mono text-[0.72em] uppercase tracking-widest text-[#20D9FF]">
          {sample.department} • SEM {sample.semester}
        </span>
      </div>

      {/* Center hero title block with subject-specific accent */}
      <div
        className="my-6 rounded-2xl border border-white/15 p-6 sm:p-8"
        style={{
          background: `linear-gradient(135deg, ${sample.primaryHex}24 0%, #090D18 58%, ${sample.secondaryHex}1f 100%)`,
        }}
      >
        <div
          className="mb-4 h-1.5 w-24 rounded-full"
          style={{
            background: `linear-gradient(90deg, ${sample.primaryHex}, ${sample.secondaryHex})`,
          }}
        />
        <p className="font-mono text-[0.82em] font-bold uppercase tracking-[0.2em] text-[#FFAA45]">
          {sample.paperCode} • {sample.paperType}
        </p>
        <h3 className="mt-2 font-display text-[1.75em] font-black uppercase leading-tight tracking-wide text-[#F5F7FF]">
          {sample.paperName}
        </h3>
        <p className="mt-2 text-[1em] text-[#B8C3D9]">{sample.subtitle}</p>

        <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
          {sample.units.map((u) => (
            <div
              key={u.unitNumber}
              className="rounded-xl border border-white/15 bg-[#090D18]/80 p-3"
            >
              <p className="font-mono text-[0.72em] font-bold uppercase text-[#FFAA45]">
                Unit {u.unitNumber}
              </p>
              <p className="mt-0.5 text-[0.82em] font-semibold text-[#F5F7FF]">
                {u.title}
              </p>
            </div>
          ))}
          <div className="rounded-xl border border-white/15 bg-[#090D18]/80 p-3">
            <p className="font-mono text-[0.72em] font-bold uppercase text-[#20D9FF]">
              Page 4
            </p>
            <p className="mt-0.5 text-[0.82em] font-semibold text-[#F5F7FF]">
              Quick Revision Sheet
            </p>
          </div>
        </div>
      </div>

      {/* Honest non-official notice */}
      <div className="rounded-xl border border-[#FF8A24]/35 bg-[#FF8A24]/10 p-3.5 text-[0.8em] leading-relaxed text-[#ffe4c4]">
        <strong className="font-bold text-[#FFAA45]">Illustrative Sample Notice:</strong>{" "}
        This preview demonstrates the notes structure and formatting for{" "}
        <strong>{sample.paperName} ({sample.paperCode})</strong>. It is illustrative
        study material — not an official MAKAUT publication, and it contains no fabricated
        PYQs or guaranteed exam claims.
      </div>
    </article>
  );
}

function UnitPage({
  unit,
  sample,
}: {
  unit: SampleUnit;
  sample: SubjectSampleCopy;
}) {
  return (
    <article className="space-y-5 font-sans text-[1em] text-[#F5F7FF]">
      <header className="border-b border-[#FF8A24]/45 pb-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#FF8A24]/50 bg-[#FF8A24]/15 px-2.5 py-0.5 text-[0.72em] font-bold uppercase tracking-[0.12em] text-[#FFAA45]">
            SAMPLE COPY — FORMAT DEMONSTRATION
          </span>
          <span className="font-mono text-[0.72em] uppercase tracking-wider text-[#20D9FF]">
            {sample.paperCode} • {sample.department}
          </span>
        </div>
        <h3 className="text-[1.28em] font-extrabold uppercase leading-snug tracking-tight text-[#FF8A24]">
          UNIT {unit.unitNumber} — {unit.title}
        </h3>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <ExamHighlightBadge label="EXAM-FOCUSED PREPARATION" />
          <span className="inline-flex items-center rounded-full border border-[#20D9FF]/45 bg-[#20D9FF]/10 px-2.5 py-0.5 font-mono text-[0.7em] font-bold uppercase tracking-wider text-[#20D9FF]">
            {unit.topicTag}
          </span>
        </div>
      </header>

      {/* Definition highlight panel */}
      <div className="rounded-xl border border-[#FF8A24]/35 bg-[#101A30] px-4 py-3.5 text-[#F5F7FF]">
        <p className="font-mono text-[0.74em] font-bold uppercase tracking-widest text-[#FFAA45]">
          Key Definition
        </p>
        <p className="mt-1 leading-[1.65]">
          <strong className="rounded bg-[#FF8A24]/15 px-1.5 py-0.5 font-semibold text-[#FFAA45]">
            {unit.definitionTerm}:
          </strong>{" "}
          {unit.definition}
        </p>
      </div>

      {/* Questions & 4-5 mark structured answers */}
      {unit.questions.map((q) => (
        <section key={q.code} className="space-y-3.5 leading-[1.68]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-md border border-[#9875FF]/45 bg-[#9875FF]/15 px-2.5 py-0.5 font-mono text-[0.72em] font-bold uppercase tracking-wider text-[#d8b4fe]">
              Illustrative {q.marks} Format
            </span>
            <div className="flex flex-wrap gap-1.5">
              {q.keyTerms.map((term) => (
                <span
                  key={term}
                  className="rounded bg-[#FF8A24]/15 px-2 py-0.5 font-mono text-[0.7em] font-semibold text-[#FFAA45]"
                >
                  {term}
                </span>
              ))}
            </div>
          </div>

          <h4 className="rounded-r-xl border-l-4 border-[#FF8A24] bg-[#FF8A24]/10 px-4 py-3 text-[1.06em] font-bold leading-snug text-[#F5F7FF]">
            {q.code}. {q.question}
          </h4>

          <p className="font-mono text-[0.9em] font-bold uppercase tracking-[0.14em] text-[#FFAA45]">
            Answer:
          </p>

          <p className="text-[#F5F7FF]">{q.answer}</p>

          <ul className="list-disc space-y-2 pl-5 text-[#F5F7FF] marker:text-[#FF8A24]">
            {q.bullets.map((bullet) => {
              const colonIdx = bullet.indexOf(":");
              if (colonIdx > 0 && colonIdx < 38) {
                const lead = bullet.slice(0, colonIdx + 1);
                const rest = bullet.slice(colonIdx + 1);
                return (
                  <li key={bullet}>
                    <strong className="text-[#FFAA45]">{lead}</strong>
                    {rest}
                  </li>
                );
              }
              return <li key={bullet}>{bullet}</li>;
            })}
          </ul>

          <div className="rounded-xl border border-[#20D9FF]/35 bg-[#20D9FF]/10 px-4 py-3">
            <p className="flex items-center gap-1.5 font-bold text-[#20D9FF]">
              <Lightbulb className="h-4 w-4 shrink-0" /> Practical Example
            </p>
            <p className="mt-0.5 text-[#F5F7FF]">{q.example}</p>
          </div>
        </section>
      ))}

      {/* Clean visual concept-flow diagram */}
      <div className="rounded-xl border border-white/15 bg-[#0d152a] p-4">
        <p className="mb-3 font-mono text-[0.75em] font-bold uppercase tracking-widest text-[#20D9FF]">
          Diagram — {unit.diagramTitle}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {unit.diagramSteps.map((step, idx) => (
            <div key={step} className="flex items-center gap-2">
              <span
                className="rounded-lg border px-3 py-1.5 font-mono text-[0.76em] font-bold text-[#F5F7FF]"
                style={{
                  borderColor: `${sample.primaryHex}88`,
                  backgroundColor: `${sample.primaryHex}1f`,
                }}
              >
                {step}
              </span>
              {idx < unit.diagramSteps.length - 1 && (
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#FFAA45]" />
              )}
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

function QuickRevisionPage({ sample }: { sample: SubjectSampleCopy }) {
  return (
    <article className="space-y-5 font-sans text-[1em] text-[#F5F7FF]">
      <header className="border-b border-[#FF8A24]/45 pb-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#FF8A24]/50 bg-[#FF8A24]/15 px-2.5 py-0.5 text-[0.72em] font-bold uppercase tracking-[0.12em] text-[#FFAA45]">
            QUICK REVISION SUMMARY
          </span>
          <span className="font-mono text-[0.72em] uppercase tracking-wider text-[#20D9FF]">
            {sample.paperCode} • {sample.paperName}
          </span>
        </div>
        <h3 className="text-[1.28em] font-extrabold uppercase tracking-tight text-[#FF8A24]">
          Last-Minute Revision Sheet
        </h3>
      </header>

      <div className="space-y-3">
        {sample.quickRevision.map((point, idx) => (
          <div
            key={point}
            className="flex items-start gap-3 rounded-xl border border-white/15 bg-[#101A30] p-4"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#FF8A24]/60 bg-[#FF8A24]/15 font-mono text-[0.76em] font-bold text-[#FFAA45]">
              0{idx + 1}
            </span>
            <p className="pt-0.5 leading-[1.6] text-[#F5F7FF]">{point}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[#25D6A2]/35 bg-[#25D6A2]/10 p-4 text-[0.88em]">
        <p className="flex items-center gap-2 font-bold text-[#25D6A2]">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> Full Study Material Delivery Note
        </p>
        <p className="mt-1 leading-relaxed text-[#F5F7FF]">
          Paid PDFs are never exposed through public URLs. After you place an order via
          personal UPI and SN Security verifies actual payment credit, the complete PDF is
          delivered manually via Email or WhatsApp.
        </p>
      </div>

      <div className="rounded-xl border border-[#FF8A24]/35 bg-[#FF8A24]/10 p-3.5 text-[0.8em] leading-relaxed text-[#ffe4c4]">
        <strong className="text-[#FFAA45]">Reminder:</strong> This 4-page preview is an
        illustrative format demonstration — not official MAKAUT syllabus material and
        does not claim guaranteed exam questions or PYQs.
      </div>
    </article>
  );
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
  const [viewerOpen, setViewerOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomIndex, setZoomIndex] = useState(2); // 100%
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const zoom = ZOOM_STEPS[zoomIndex];
  const coveredByPkg = hydrated && isSubjectCoveredByPackage(product.subjectId);

  useEffect(() => {
    if (!viewerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setViewerOpen(false);
      } else if (event.key === "ArrowRight") {
        setCurrentPage((p) => Math.min(TOTAL_PAGES, p + 1));
      } else if (event.key === "ArrowLeft") {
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
  }, [viewerOpen]);

  const openViewer = () => {
    setCurrentPage(1);
    setZoomIndex(2);
    setViewerOpen(true);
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

  const pageLabels = ["Cover", "Unit 1", "Unit 2", "Revision"];

  const viewerModal = (
    <AnimatePresence>
      {viewerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-0 backdrop-blur-md sm:p-4"
          onClick={closeViewer}
        >
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Sample Copy Viewer — ${sample.paperName} (${sample.paperCode})`}
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            onClick={(event) => event.stopPropagation()}
            className={`flex flex-col overflow-hidden border border-[#FF8A24]/40 bg-[#060d1f] shadow-2xl ${
              isFullscreen
                ? "h-screen w-screen rounded-none"
                : "h-full w-full sm:h-[92vh] sm:max-w-5xl sm:rounded-2xl"
            }`}
          >
            {/* Top Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-obsidian/95 px-3 py-2.5 sm:px-5 sm:py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <FileText className="h-4 w-4 shrink-0 text-[#FFAA45]" />
                <div className="min-w-0">
                  <p className="truncate font-mono text-[11px] font-bold uppercase tracking-wider text-[#FFAA45]">
                    SAMPLE COPY — FORMAT DEMONSTRATION
                  </p>
                  <p className="truncate text-[11px] text-[#B8C3D9]">
                    {sample.paperName} ({sample.paperCode}) • {sample.department} Sem{" "}
                    {sample.semester}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="flex items-center rounded-lg border border-white/15 bg-navy-950/90 p-0.5">
                  <button
                    type="button"
                    onClick={() => setZoomIndex((i) => Math.max(0, i - 1))}
                    disabled={zoomIndex === 0}
                    aria-label="Zoom out"
                    className="rounded-md p-1.5 text-[#F5F7FF] transition-colors hover:bg-white/10 hover:text-[#FFAA45] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <span className="min-w-[46px] text-center font-mono text-[11px] font-bold text-[#F5F7FF]">
                    {zoom}%
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setZoomIndex((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))
                    }
                    disabled={zoomIndex === ZOOM_STEPS.length - 1}
                    aria-label="Zoom in"
                    className="rounded-md p-1.5 text-[#F5F7FF] transition-colors hover:bg-white/10 hover:text-[#FFAA45] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                  className="rounded-lg border border-white/15 bg-navy-950/90 p-2 text-[#F5F7FF] transition-colors hover:border-[#FF8A24]/50 hover:text-[#FFAA45]"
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
                  className="rounded-lg border border-white/15 bg-navy-950/90 p-2 text-[#F5F7FF] transition-colors hover:border-rose-400/50 hover:text-rose-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Paper Viewport */}
            <div className="flex-1 overflow-auto bg-[#0b1326] p-3 sm:p-6">
              <div
                style={{
                  width: `${zoom > 100 ? zoom : 100}%`,
                  maxWidth: `${Math.round((810 * zoom) / 100)}px`,
                }}
                className="mx-auto transition-[width,max-width] duration-200"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPage}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.2 }}
                    style={{ fontSize: `${(15 * zoom) / 100}px` }}
                    className="min-h-[58vh] rounded-xl border border-[#FF8A24]/35 bg-[#090D18] px-5 py-7 shadow-[0_24px_60px_rgba(0,0,0,0.65)] sm:px-9 sm:py-9"
                  >
                    {currentPage === 1 && <CoverPage sample={sample} />}
                    {currentPage === 2 && (
                      <UnitPage unit={sample.units[0]} sample={sample} />
                    )}
                    {currentPage === 3 && (
                      <UnitPage unit={sample.units[1]} sample={sample} />
                    )}
                    {currentPage === 4 && <QuickRevisionPage sample={sample} />}

                    <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3 text-[11px] text-[#B8C3D9]">
                      <span className="font-semibold uppercase tracking-wider">
                        {BRAND.name} • {BRAND.signature}
                      </span>
                      <span className="font-mono font-bold text-[#FFAA45]">
                        Sample Page {currentPage} of {TOTAL_PAGES}
                      </span>
                    </footer>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom Navigation Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 bg-obsidian/95 px-3 py-2.5 sm:px-5 sm:py-3">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-white/15 bg-navy-950/90 px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-[#F5F7FF] transition-colors hover:border-[#FF8A24]/50 hover:text-[#FFAA45] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </button>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {pageLabels.map((lbl, i) => {
                  const p = i + 1;
                  return (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setCurrentPage(p)}
                      className={`rounded-md border px-2.5 py-1 font-mono text-[10px] font-bold uppercase transition-colors ${
                        currentPage === p
                          ? "border-[#FF8A24] bg-[#FF8A24] text-[#090D18]"
                          : "border-white/15 bg-navy-950 text-[#B8C3D9] hover:border-[#20D9FF]/50 hover:text-[#F5F7FF]"
                      }`}
                    >
                      {p}. {lbl}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(TOTAL_PAGES, p + 1))}
                disabled={currentPage === TOTAL_PAGES}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-white/15 bg-navy-950/90 px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-[#F5F7FF] transition-colors hover:border-[#FF8A24]/50 hover:text-[#FFAA45] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // Compact button mode for ProductCard
  if (mode === "button") {
    return (
      <>
        <button
          type="button"
          onClick={openViewer}
          className="mt-2 inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#FF8A24]/45 bg-[#FF8A24]/10 px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#FFAA45] transition-colors hover:border-[#FFAA45] hover:bg-[#FF8A24]/20"
        >
          <Eye className="h-3.5 w-3.5" /> PREVIEW SAMPLE COPY
        </button>
        {viewerModal}
      </>
    );
  }

  return (
    <section aria-labelledby="sample-preview-heading" className="mt-10 space-y-6">
      <div
        className="relative overflow-hidden rounded-3xl border border-[#FF8A24]/35 p-6 shadow-glass sm:p-8"
        style={{
          background: `linear-gradient(135deg, ${sample.primaryHex}18 0%, #090D18 52%, ${sample.secondaryHex}14 100%)`,
        }}
      >
        <div className="relative grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF8A24]/50 bg-[#FF8A24]/15 px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFAA45]">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              SAMPLE COPY — FORMAT DEMONSTRATION
            </div>

            <div>
              <h2
                id="sample-preview-heading"
                className="type-h2 font-display font-bold uppercase tracking-wide text-[#F5F7FF]"
              >
                PREVIEW SAMPLE COPY
              </h2>
              <p className="type-lead mt-1.5 text-[#B8C3D9]">
                Inspect the 4-page illustrative sample for{" "}
                <span className="font-semibold text-[#F5F7FF]">
                  {sample.paperName} ({sample.paperCode})
                </span>{" "}
                before purchasing.
              </p>
            </div>

            <div className="space-y-2 rounded-2xl border border-white/15 bg-[#090D18]/85 p-4 text-sm">
              <p className="text-[#B8C3D9]">
                <strong className="font-mono text-xs uppercase tracking-wider text-[#20D9FF]">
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
                  Illustrative sample demonstrating study-material format only. Not an
                  official MAKAUT syllabus release; contains no fabricated PYQs or
                  guaranteed exam predictions.
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={openViewer}
                className="exam-btn-orange min-h-[48px] px-7"
              >
                <Eye className="h-4 w-4" /> PREVIEW SAMPLE COPY
              </button>
              <span className="font-mono text-xs uppercase tracking-wider text-[#B8C3D9]">
                Cover • 2 Units • Quick Revision
              </span>
            </div>
          </div>

          {/* Miniature cover teaser */}
          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={openViewer}
              aria-label={`Open sample copy viewer for ${sample.paperName}`}
              className="group relative block w-full overflow-hidden rounded-2xl border border-white/20 bg-[#090D18] p-5 text-left shadow-2xl transition-transform duration-300 hover:-translate-y-1"
            >
              <div
                className="mb-3 h-1 w-full rounded-full"
                style={{
                  background: `linear-gradient(90deg, ${sample.primaryHex}, ${sample.secondaryHex})`,
                }}
              />
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono font-bold uppercase">
                <span className="text-[#FFAA45]">SAMPLE COPY</span>
                <span className="text-[#20D9FF]">4 Pages</span>
              </div>
              <p className="mt-3 font-display text-sm font-extrabold uppercase text-[#F5F7FF]">
                {sample.paperName}
              </p>
              <p className="mt-1 font-mono text-xs text-[#FFAA45]">{sample.paperCode}</p>
              <p className="mt-2 line-clamp-2 text-xs text-[#B8C3D9]">
                {sample.units[0].definition}
              </p>
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#FF8A24] px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase text-[#090D18] transition-colors group-hover:bg-[#FFAA45]">
                <BookOpen className="h-3.5 w-3.5" /> Open 4-Page Viewer
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Purchase strip below preview */}
      <div className="cyber-panel flex flex-col justify-between gap-4 border-[#FF8A24]/35 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#FFAA45]">
            Individual Subject Suggestion — {formatINR(product.price)}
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
            <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300">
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
            className="exam-btn-orange min-h-[48px] shrink-0 px-8"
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

      {viewerModal}
    </section>
  );
}
