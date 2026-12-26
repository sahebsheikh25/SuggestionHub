"use client";

import { AlertCircle, Download, ExternalLink, Loader2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, PDFPageProxy, RenderTask } from "pdfjs-dist";
import { cn } from "@/lib/utils";

const A4_ASPECT_RATIO = 210 / 297;

type PdfCanvasPageProps = {
  pdfDoc: PDFDocumentProxy;
  pageNumber: number;
  containerWidth: number;
  zoom: number;
  title: string;
  showPageBadge?: boolean;
  totalPages?: number;
};

function PdfCanvasPage({
  pdfDoc,
  pageNumber,
  containerWidth,
  zoom,
  title,
  showPageBadge = false,
  totalPages = 1,
}: PdfCanvasPageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);
  const [rendering, setRendering] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<number>(A4_ASPECT_RATIO);
  const [cssSize, setCssSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    if (!containerWidth || containerWidth < 40) return;

    let cancelled = false;

    const cancelInFlight = () => {
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // Ignore cancellation races
        }
        renderTaskRef.current = null;
      }
    };

    const renderPage = async () => {
      setRendering(true);
      setPageError(null);
      cancelInFlight();

      let page: PDFPageProxy | null = null;
      try {
        page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        if (baseViewport.width <= 0 || baseViewport.height <= 0) {
          throw new Error("Invalid PDF page dimensions.");
        }

        const ratio = baseViewport.width / baseViewport.height;
        setAspectRatio(ratio);

        // Fit cleanly inside available container width (subtract 4px for wrapper border + rounding)
        const maxFitWidth = Math.max(120, Math.floor(containerWidth) - 4);
        const targetCssWidth = Math.max(120, Math.floor(maxFitWidth * zoom));
        const fitScale = targetCssWidth / baseViewport.width;
        const targetCssHeight = Math.max(120, Math.floor(baseViewport.height * fitScale));

        // High-DPI sharpness on Retina / mobile screens (clamped to protect mobile GPU memory)
        const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 3);
        const renderViewport = page.getViewport({ scale: fitScale * dpr });

        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;

        const ctx = canvas.getContext("2d", { alpha: false });
        if (!ctx) throw new Error("Canvas 2D context unavailable.");

        canvas.width = Math.floor(renderViewport.width);
        canvas.height = Math.floor(renderViewport.height);
        canvas.style.width = `${targetCssWidth}px`;
        canvas.style.height = `${targetCssHeight}px`;

        // Paint white backing before drawing page to eliminate transparent flash
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const task = page.render({
          canvasContext: ctx,
          viewport: renderViewport,
        });
        renderTaskRef.current = task;
        await task.promise;

        if (!cancelled) {
          renderTaskRef.current = null;
          setCssSize({ w: targetCssWidth, h: targetCssHeight });
          setRendering(false);
        }
      } catch (err: unknown) {
        const name =
          err && typeof err === "object" && "name" in err
            ? String((err as { name: unknown }).name)
            : "";
        if (cancelled || name === "RenderingCancelledException") return;
        setPageError("Unable to render this PDF page.");
        setRendering(false);
      } finally {
        if (page) {
          try {
            page.cleanup();
          } catch {
            // Safe cleanup
          }
        }
      }
    };

    void renderPage();

    return () => {
      cancelled = true;
      cancelInFlight();
    };
  }, [pdfDoc, pageNumber, containerWidth, zoom]);

  const placeholderHeight = Math.max(
    180,
    Math.round((containerWidth * zoom) / aspectRatio)
  );

  return (
    <div
      className="relative mx-auto box-border overflow-hidden rounded-lg border border-white/15 bg-white shadow-[0_14px_40px_rgba(0,0,0,0.5)]"
      style={{
        width: cssSize ? `${cssSize.w + 2}px` : "100%",
        maxWidth: zoom <= 1 ? "100%" : "none",
        minHeight: cssSize ? undefined : `${placeholderHeight}px`,
      }}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`${title} — Page ${pageNumber} of ${totalPages}`}
        className="block max-w-none select-none"
        style={zoom <= 1 ? { width: "100%", height: "auto" } : undefined}
      />

      {showPageBadge && (
        <span className="pointer-events-none absolute left-2 top-2 rounded-md border border-[#FF8A24]/45 bg-[#090D18]/90 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#FFAA45] shadow-md">
          {pageNumber} / {totalPages}
        </span>
      )}

      {rendering && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0b1326]/75 backdrop-blur-[1px]"
        >
          <Loader2 className="h-5 w-5 animate-spin text-[#20D9FF]" />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#E2E8F0]">
            Rendering page {pageNumber}...
          </span>
        </div>
      )}

      {pageError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#090D18]/95 p-4 text-center">
          <AlertCircle className="h-6 w-6 text-rose-400" />
          <p className="text-xs font-medium text-rose-200">{pageError}</p>
        </div>
      )}
    </div>
  );
}

export type PdfCanvasViewerProps = {
  url: string;
  title: string;
  pageNumber: number;
  zoom?: number;
  mode?: "single" | "scroll";
  onNumPages?: (numPages: number) => void;
  onActivePageChange?: (pageNum: number) => void;
  className?: string;
  paddingClassName?: string;
  downloadName?: string;
};

export function PdfCanvasViewer({
  url,
  title,
  pageNumber,
  zoom = 1,
  mode = "single",
  onNumPages,
  onActivePageChange,
  className,
  paddingClassName = "p-2 sm:p-4",
  downloadName,
}: PdfCanvasViewerProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLDivElement | null>(null);
  const pageRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const pdfDocRef = useRef<PDFDocumentProxy | null>(null);

  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);

  // Store latest callbacks in refs to avoid re-subscribing effects
  const onNumPagesRef = useRef(onNumPages);
  onNumPagesRef.current = onNumPages;
  const onActivePageChangeRef = useRef(onActivePageChange);
  onActivePageChangeRef.current = onActivePageChange;

  // Observe exact available inner width (debounced to prevent duplicate rapid re-renders)
  useEffect(() => {
    const el = measureRef.current;
    if (!el) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    const updateWidth = () => {
      const next = Math.floor(el.clientWidth);
      if (next >= 40) {
        setContainerWidth((prev) => (Math.abs(prev - next) >= 2 ? next : prev));
      }
    };

    updateWidth();

    const observer = new ResizeObserver(() => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(updateWidth, 90);
    });
    observer.observe(el);

    return () => {
      if (timer) clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  // Load PDF document once per URL via dynamic client-only import
  useEffect(() => {
    let cancelled = false;
    let destroyTask: (() => void) | null = null;

    setLoading(true);
    setLoadError(null);
    setPdfDoc(null);
    setNumPages(0);

    const load = async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        if (cancelled) return;

        // Self-hosted worker copied from pdfjs-dist into /public for reliability
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        const loadingTask = pdfjs.getDocument({
          url,
          withCredentials: false,
        });

        destroyTask = () => {
          try {
            void loadingTask.destroy();
          } catch {
            // Ignore already destroyed task
          }
        };

        const doc = await loadingTask.promise;
        if (cancelled) {
          void doc.destroy();
          return;
        }

        pdfDocRef.current = doc;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setLoading(false);
        onNumPagesRef.current?.(doc.numPages);
      } catch (err) {
        if (cancelled) return;
        console.error("Failed to load sample PDF:", err);
        setLoadError("Could not load this sample PDF inline.");
        setLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
      destroyTask?.();
      if (pdfDocRef.current) {
        const prev = pdfDocRef.current;
        pdfDocRef.current = null;
        void prev.destroy();
      }
    };
  }, [url]);

  // Reset scroll top when switching pages in single-page mode
  useEffect(() => {
    if (mode !== "single") return;
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [pageNumber, url, mode]);

  // Track visible page in continuous scroll mode via IntersectionObserver
  const setPageWrapperRef = useCallback((p: number, node: HTMLDivElement | null) => {
    if (node) {
      pageRefs.current.set(p, node);
    } else {
      pageRefs.current.delete(p);
    }
  }, []);

  useEffect(() => {
    if (mode !== "scroll" || !pdfDoc || numPages === 0) return;
    const root = scrollContainerRef.current;
    if (!root) return;

    const visibleRatios = new Map<number, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const p = Number((entry.target as HTMLElement).dataset.pageNum);
          if (!Number.isFinite(p)) continue;
          visibleRatios.set(p, entry.intersectionRatio);
        }
        let bestPage = 0;
        let bestRatio = 0;
        visibleRatios.forEach((ratio, p) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestPage = p;
          }
        });
        if (bestPage > 0) {
          onActivePageChangeRef.current?.(bestPage);
        }
      },
      { root, threshold: [0.2, 0.5, 0.75] }
    );

    pageRefs.current.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [mode, pdfDoc, numPages]);

  const safePage = numPages > 0 ? Math.max(1, Math.min(numPages, pageNumber)) : 1;
  const pageList =
    mode === "scroll" && numPages > 0
      ? Array.from({ length: numPages }, (_, i) => i + 1)
      : [safePage];

  return (
    <div
      ref={scrollContainerRef}
      className={cn(
        "relative w-full overscroll-contain bg-[#0b1326]",
        zoom > 1 ? "overflow-x-auto overflow-y-auto" : "overflow-x-hidden overflow-y-auto",
        paddingClassName,
        className
      )}
      style={{ WebkitOverflowScrolling: "touch" }}
    >
      {/* Hidden inner width probe so zoom overflow never skews measured fit width */}
      <div ref={measureRef} className="h-0 w-full" aria-hidden="true" />

      {loading && (
        <div
          className="flex w-full flex-col items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#081024] p-8 text-center"
          style={{ aspectRatio: "210 / 297", maxHeight: "70vh" }}
        >
          <Loader2 className="h-7 w-7 animate-spin text-[#20D9FF]" />
          <div className="space-y-1">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#F5F7FF]">
              Loading Sample PDF...
            </p>
            <p className="text-xs text-[#94A3B8]">
              Preparing crisp mobile-fitted preview pages
            </p>
          </div>
        </div>
      )}

      {!loading && loadError && (
        <div className="flex min-h-[260px] w-full flex-col items-center justify-center gap-4 rounded-xl border border-rose-500/35 bg-[#090D18] p-6 text-center">
          <AlertCircle className="h-8 w-8 text-rose-400" />
          <div className="space-y-1">
            <p className="font-display text-sm font-bold uppercase text-[#F5F7FF]">
              {loadError}
            </p>
            <p className="text-xs text-[#B8C3D9]">
              You can still open or download the exact colorful A4 PDF directly.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#FF8A24] px-4 font-mono text-xs font-bold uppercase text-[#090D18]"
            >
              <ExternalLink className="h-4 w-4" /> Open PDF
            </a>
            <a
              href={url}
              download={downloadName ?? true}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#20D9FF]/50 bg-[#20D9FF]/15 px-4 font-mono text-xs font-bold uppercase text-[#20D9FF]"
            >
              <Download className="h-4 w-4" /> Download
            </a>
          </div>
        </div>
      )}

      {!loading && !loadError && pdfDoc && containerWidth >= 40 && (
        <div className="flex flex-col items-center gap-4 pb-2">
          {pageList.map((p) => (
            <div
              key={p}
              data-page-num={p}
              ref={(node) => setPageWrapperRef(p, node)}
              className={cn(
                "flex w-full justify-center",
                zoom > 1 ? "min-w-fit" : "min-w-0"
              )}
            >
              <PdfCanvasPage
                pdfDoc={pdfDoc}
                pageNumber={p}
                containerWidth={containerWidth}
                zoom={zoom}
                title={title}
                showPageBadge={mode === "scroll"}
                totalPages={numPages}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
