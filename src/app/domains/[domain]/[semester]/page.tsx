import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Info } from "lucide-react";
import { PRICING, SEMESTERS } from "@/config/site";
import { DOMAINS, getDomainById } from "@/data/domains";
import { INDIVIDUAL_PRODUCTS } from "@/data/products";
import { getPackageForDomainSemester } from "@/data/packages";
import { getSemesterOrdinal } from "@/data/catalog";
import { ProductCard } from "@/components/products/ProductCard";
import { PackageCard } from "@/components/packages/PackageCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SelectionContextTracker } from "@/components/providers/SelectionContextTracker";
import type { SemesterNumber } from "@/types/academic";

export function generateStaticParams() {
  const params: Array<{ domain: string; semester: string }> = [];
  for (const domain of DOMAINS) {
    for (const semester of SEMESTERS) {
      params.push({ domain: domain.id, semester: String(semester) });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ domain: string; semester: string }>;
}): Promise<Metadata> {
  const { domain: domainId, semester: semStr } = await params;
  const domain = getDomainById(domainId);
  const semester = Number(semStr);
  if (!domain || !SEMESTERS.includes(semester as SemesterNumber)) {
    return { title: "Semester Not Found" };
  }
  return {
    title: `${domain.code} — Semester ${semester} Suggestions`,
    description: `Browse MAKAUT B.Tech ${domain.code} ${getSemesterOrdinal(semester)} semester individual suggestions (₹${PRICING.INDIVIDUAL_SUBJECT_PRICE}) and complete semester package (₹${PRICING.COMPLETE_PACKAGE_PRICE}).`,
  };
}

export default async function DomainSemesterListingPage({
  params,
}: {
  params: Promise<{ domain: string; semester: string }>;
}) {
  const { domain: domainId, semester: semStr } = await params;
  const domain = getDomainById(domainId);
  const semester = Number(semStr) as SemesterNumber;

  if (!domain || !SEMESTERS.includes(semester)) {
    notFound();
  }

  const products = INDIVIDUAL_PRODUCTS.filter(
    (p) => p.domainId === domain.id && p.semester === semester
  );
  const pkg = getPackageForDomainSemester(domain.id, semester);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SelectionContextTracker department={domain.code} semester={semester} />

      <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-widest text-steel-400">
        <Link
          href={`/domains/${domain.id}`}
          className="inline-flex items-center gap-1.5 transition-colors hover:text-cyan-neon"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> {domain.code}
        </Link>
        <span>/</span>
        <span className="text-cyan-neon">Semester {semester}</span>
      </div>

      <div className="mt-6">
        <SectionHeader
          eyebrow={`${domain.code} • ${getSemesterOrdinal(semester)} Semester`}
          title={`${domain.code} Semester ${semester}`}
          highlight="Suggestions"
          description={
            products.length > 0
              ? `Showing ${products.length} verified MAKAUT theory subject${products.length > 1 ? "s" : ""}. Ordering is enabled only for eligible subjects; PDFs marked Coming Soon are awaiting Drive verification.`
              : `Browse status for ${domain.code} Semester ${semester}. Official syllabus entries for this branch/semester are pending verification.`
          }
        />
      </div>

      {products.length === 0 ? (
        <div className="cyber-panel mt-10 p-12 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-neon">
            Syllabus Verification Pending
          </p>
          <h2 className="mt-3 font-display text-xl uppercase tracking-wider text-white">
            {domain.code} — Semester {semester} Official Theory List Pending
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-base leading-relaxed text-steel-300">
            We do not invent paper codes or blindly copy codes from another branch or
            admission session. The verified MAKAUT {domain.code} Semester {semester}{" "}
            theory syllabus will be added here once its official syllabus PDF is checked.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href={`/domains/${domain.id}`} className="cyber-btn-secondary py-3 text-xs">
              All {domain.code} Semesters
            </Link>
            <Link href="/subjects" className="cyber-btn-primary py-3 text-xs">
              Browse Full Catalogue
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-10 space-y-12">
          {pkg && (
            <section>
              <PackageCard pkg={pkg} />
            </section>
          )}

          <section>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold uppercase tracking-wider text-white">
                Individual Subject Suggestions ({products.length})
              </h2>
              <span className="flex items-center gap-1.5 font-mono text-xs text-steel-400">
                <Info className="h-3.5 w-3.5 text-cyan-neon" /> ₹29 per subject
              </span>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
