"use client";

import { Eye, FileText, Layers } from "lucide-react";
import { useState } from "react";
import { PdfPreviewModal } from "@/components/products/PdfPreviewModal";
import type { IndividualProduct } from "@/types/product";

const FOUR_PAGE_LABELS = ["Overview", "Unit Topics", "Long Q&A", "Revision"] as const;

export function GeneratedSubjectPdfPreview({
  product,
  pdfUrl,
  mode = "button",
}: {
  product: IndividualProduct;
  pdfUrl: string;
  mode?: "button" | "section";
}) {
  const [open, setOpen] = useState(false);

  const modal = (
    <PdfPreviewModal
      open={open}
      onClose={() => setOpen(false)}
      pdfUrl={pdfUrl}
      title={`${product.paperName} — 4-Page Study Guide`}
      subtitle={`${product.paperCode} • ${product.department} Sem ${product.semester} • ${product.curriculumSession || "MAKAUT Syllabus"}`}
      badgeLabel="4-PAGE STUDY GUIDE"
      downloadName={`${product.slug}-study-guide.pdf`}
      variant="micro"
      pageLabels={FOUR_PAGE_LABELS}
    />
  );

  if (mode === "section") {
    return (
      <>
        <section
          aria-labelledby={`pdf-preview-sec-${product.subjectId}`}
          className="mt-8 rounded-2xl border border-[#16A34A]/45 bg-gradient-to-br from-[#071428] via-[#090D18] to-[#0a1326] p-5 shadow-glass sm:rounded-3xl sm:p-8"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#22C55E]">
                <Layers className="h-3.5 w-3.5" /> 4-Page White A4 Study Guide
              </p>
              <h2
                id={`pdf-preview-sec-${product.subjectId}`}
                className="type-h2 mt-1.5 break-words font-display font-bold uppercase tracking-wide text-[#F5F7FF]"
              >
                {product.paperCode} — {product.paperName}
              </h2>
              <p className="mt-1.5 text-sm text-[#B8C3D9]">
                Preview all 4 pages — syllabus overview, unit-wise important topics,
                curated short/long suggestions, and printable revision checklist.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="cyber-btn-secondary shrink-0 border-[#16A34A]/65 py-3 text-[#22C55E] hover:border-[#22C55E] hover:bg-[#16A34A]/15"
            >
              <FileText className="h-4 w-4" /> Preview 4-Page PDF
            </button>
          </div>
        </section>
        {modal}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-[36px] w-full touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[#16A34A]/60 bg-[#16A34A]/12 px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#22C55E] transition-colors hover:border-[#22C55E] hover:bg-[#16A34A]/20 hover:text-white"
      >
        <Eye className="h-3.5 w-3.5" /> Preview PDF
      </button>
      {modal}
    </>
  );
}
