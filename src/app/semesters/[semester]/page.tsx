import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SEMESTERS } from "@/config/site";
import { DOMAINS } from "@/data/domains";
import { INDIVIDUAL_PRODUCTS } from "@/data/products";
import { SEMESTER_PACKAGES } from "@/data/packages";
import { getSemesterOrdinal } from "@/data/catalog";
import { ProductCard } from "@/components/products/ProductCard";
import { PackageCard } from "@/components/packages/PackageCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SelectionContextTracker } from "@/components/providers/SelectionContextTracker";
import type { SemesterNumber } from "@/types/academic";

export function generateStaticParams() {
  return SEMESTERS.map((semester) => ({ semester: String(semester) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ semester: string }>;
}): Promise<Metadata> {
  const { semester: semStr } = await params;
  const semester = Number(semStr);
  if (!SEMESTERS.includes(semester as SemesterNumber)) {
    return { title: "Semester Not Found" };
  }
  return {
    title: `Semester ${semester} Suggestions`,
    description: `Browse ${getSemesterOrdinal(semester)} semester subjects and packages across CSE, CSE-AI, and CSE-CS.`,
  };
}

export default async function SemesterDetailPage({
  params,
}: {
  params: Promise<{ semester: string }>;
}) {
  const { semester: semStr } = await params;
  const semester = Number(semStr) as SemesterNumber;
  if (!SEMESTERS.includes(semester)) {
    notFound();
  }

  const subjectsInSem = INDIVIDUAL_PRODUCTS.filter((p) => p.semester === semester);
  const packagesInSem = SEMESTER_PACKAGES.filter((p) => p.semester === semester);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SelectionContextTracker semester={semester} />

      <Link
        href="/semesters"
        className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-steel-400 transition-colors hover:text-cyan-neon"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to All Semesters
      </Link>

      <div className="mt-6">
        <SectionHeader
          eyebrow={`${getSemesterOrdinal(semester)} Semester`}
          title={`Semester ${semester}`}
          highlight="Overview"
          description="Departments remain strictly separate. Choose a specific department below or browse all listed subjects and packages for this semester."
        />
      </div>

      {/* Department quick links */}
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {DOMAINS.map((domain) => {
          const count = subjectsInSem.filter((s) => s.domainId === domain.id).length;
          return (
            <Link
              key={domain.id}
              href={`/domains/${domain.id}/${semester}`}
              className="cyber-panel cyber-panel-hover flex items-center justify-between p-5"
            >
              <div>
                <p className="font-display text-lg font-bold text-white">
                  {domain.code} — Sem {semester}
                </p>
                <p className="font-mono text-xs text-steel-400">
                  {count > 0 ? `${count} listed subjects` : "Browse Syllabus Status"}
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-cyan-neon" />
            </Link>
          );
        })}
      </div>

      {subjectsInSem.length === 0 ? (
        <div className="cyber-panel mt-10 p-12 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-neon">
            Syllabus Verification In Progress
          </p>
          <h2 className="mt-3 font-display text-xl uppercase tracking-wider text-white">
            Semester {semester} Catalogue Open for Verification
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-base leading-relaxed text-steel-300">
            Official MAKAUT syllabus entries for Semester {semester} are being verified
            per branch before listing so subject codes are never copied from another
            curriculum version.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/semesters" className="cyber-btn-secondary">
              Browse All Semesters
            </Link>
            <Link href="/subjects" className="cyber-btn-primary">
              Search Subject Catalogue
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-12 space-y-12">
          {packagesInSem.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-xl font-bold uppercase tracking-wider text-violet-neon">
                Complete Semester Packages ({packagesInSem.length})
              </h2>
              <div className="grid gap-6">
                {packagesInSem.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} />
                ))}
              </div>
            </section>
          )}

          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold uppercase tracking-wider text-cyan-neon">
              Individual Subjects ({subjectsInSem.length})
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {subjectsInSem.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
