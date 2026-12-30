import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, FileText, ShieldCheck } from "lucide-react";
import { INDIVIDUAL_PRODUCTS, getIndividualProductBySlug } from "@/data/products";
import { getMicroSuggestionBySubjectId } from "@/data/micro-suggestion";
import { getPackageForDomainSemester } from "@/data/packages";
import { getSampleBySubjectId } from "@/data/samples";
import { getGeneratedSubjectPreviewUrl } from "@/data/generated-subject-previews";
import { AvailabilityBadge } from "@/components/ui/AvailabilityBadge";
import { ExamHighlightBadge } from "@/components/ui/ExamHighlightBadge";
import { MicroSuggestionSection } from "@/components/products/MicroSuggestionSection";
import { ProductPurchasePanel } from "@/components/products/ProductPurchasePanel";
import { SampleCopyPreview } from "@/components/products/SampleCopyPreview";
import { GeneratedSubjectPdfPreview } from "@/components/products/GeneratedSubjectPdfPreview";
import { SelectionContextTracker } from "@/components/providers/SelectionContextTracker";
import { SubjectIllustration } from "@/components/subjects/SubjectIllustration";
import { formatINR } from "@/lib/pricing";

export function generateStaticParams() {
  return INDIVIDUAL_PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getIndividualProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: `${product.paperCode} — ${product.paperName}`,
    description: product.description,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getIndividualProductBySlug(slug);
  if (!product) notFound();

  const candidatePackage = getPackageForDomainSemester(product.domainId, product.semester);
  const relatedPackage = candidatePackage?.includedSubjects.some(
    (s) => s.subjectId === product.subjectId
  )
    ? candidatePackage
    : undefined;
  const microSuggestion = getMicroSuggestionBySubjectId(product.subjectId);
  const sample = getSampleBySubjectId(product.subjectId);
  const generatedPreviewUrl = getGeneratedSubjectPreviewUrl(product.slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SelectionContextTracker
        department={product.department}
        semester={product.semester}
      />

      <Link
        href={`/domains/${product.domainId}/${product.semester}`}
        className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-steel-400 transition-colors hover:text-cyan-neon"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to {product.department} Sem{" "}
        {product.semester}
      </Link>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="cyber-panel p-6 sm:p-8">
            <SubjectIllustration
              paperCode={product.paperCode}
              paperName={product.paperName}
              domainId={product.domainId}
              paperType={product.paperType}
              variant="hero"
              className="mb-6"
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="exam-code-pill px-3 py-1">{product.paperCode}</span>
              <ExamHighlightBadge label="EXAM-FOCUSED PREPARATION" />
              <AvailabilityBadge
                available={product.isAvailable}
                label={product.availabilityLabel}
              />
            </div>

            <h1 className="type-h2 mt-4 font-display font-bold uppercase leading-tight tracking-wide text-[#F5F7FF]">
              {product.paperName}
            </h1>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-md border border-white/15 bg-navy-900 px-3 py-1 font-mono text-xs text-[#F5F7FF]">
                Department: {product.department}
              </span>
              <span className="rounded-md border border-white/15 bg-navy-900 px-3 py-1 font-mono text-xs text-[#F5F7FF]">
                Semester: {product.semester}
              </span>
              <span className="rounded-md border border-[#9875FF]/45 bg-[#9875FF]/15 px-3 py-1 font-mono text-xs text-[#d6c7ff]">
                Paper Type: {product.paperType}
              </span>
            </div>

            <p className="type-lead mt-5 text-[#B8C3D9]">
              {product.description}
            </p>

            <div className="mt-6 border-t border-white/15 pt-5">
              <h2 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#FFAA45]">
                <FileText className="h-4 w-4" /> Subject Metadata & Delivery Notes
              </h2>
              <ul className="mt-3 space-y-2.5 text-[15px] text-[#F5F7FF]">
                {product.scopeNotes.map((note) => (
                  <li key={note} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#20D9FF]" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-cyan-neon/20 bg-cyan-neon/5 p-5 text-sm text-steel-300">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-cyan-neon" />
            <p className="leading-relaxed">
              Paid PDFs are never exposed via public URLs. After you pay via personal UPI
              and SN Security verifies actual bank credit, your suggestion PDF is sent
              manually to your Email or WhatsApp.
            </p>
          </div>
        </div>

        <aside className="space-y-5 lg:col-span-5">
          <div className="sticky top-24 space-y-5">
            <ProductPurchasePanel product={product} />

            {relatedPackage && (
              <div className="cyber-panel p-5">
                <p className="font-mono text-[10px] uppercase tracking-widest text-violet-neon">
                  Also Available as Bundle
                </p>
                <p className="mt-1.5 font-display text-sm font-bold uppercase text-white">
                  {relatedPackage.title}
                </p>
                <p className="mt-1 text-xs text-steel-400">
                  {formatINR(relatedPackage.price)} for all {relatedPackage.totalSubjects}{" "}
                  subjects ({relatedPackage.availabilityLabel})
                </p>
                <Link
                  href={`/packages/${relatedPackage.slug}`}
                  className="mt-3 inline-block font-mono text-xs uppercase tracking-wider text-cyan-neon hover:underline"
                >
                  Inspect Complete Package →
                </Link>
              </div>
            )}
          </div>
        </aside>
      </div>

      {microSuggestion && (
        <MicroSuggestionSection product={microSuggestion} completeProduct={product} />
      )}

      {sample ? (
        <SampleCopyPreview product={product} sample={sample} />
      ) : generatedPreviewUrl ? (
        <GeneratedSubjectPdfPreview
          product={product}
          pdfUrl={generatedPreviewUrl}
          mode="section"
        />
      ) : null}
    </div>
  );
}
