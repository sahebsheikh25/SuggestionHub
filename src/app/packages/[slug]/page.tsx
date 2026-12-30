import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Package } from "lucide-react";
import { SEMESTER_PACKAGES, getPackageBySlug } from "@/data/packages";
import { AvailabilityBadge } from "@/components/ui/AvailabilityBadge";
import { PackagePurchasePanel } from "@/components/packages/PackagePurchasePanel";
import { SelectionContextTracker } from "@/components/providers/SelectionContextTracker";
import { formatINR } from "@/lib/pricing";
import type { DomainId } from "@/types/academic";

const DOMAIN_IMAGES: Record<DomainId, string> = {
  cse: "/assets/images/track-cse.jpg",
  "cse-ai": "/assets/images/track-cse-ai.jpg",
  "cse-cs": "/assets/images/track-cse-cs.jpg",
};

export function generateStaticParams() {
  return SEMESTER_PACKAGES.map((pkg) => ({ slug: pkg.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pkg = getPackageBySlug(slug);
  if (!pkg) return { title: "Package Not Found" };
  return {
    title: pkg.title,
    description: pkg.description,
  };
}

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pkg = getPackageBySlug(slug);
  if (!pkg) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SelectionContextTracker department={pkg.department} semester={pkg.semester} />

      <Link
        href={`/domains/${pkg.domainId}/${pkg.semester}`}
        className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-steel-400 transition-colors hover:text-cyan-neon"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to {pkg.department} Sem {pkg.semester}
      </Link>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="cyber-panel overflow-hidden">
            <div className="relative aspect-[16/7] w-full overflow-hidden border-b border-white/15">
              <Image
                src={DOMAIN_IMAGES[pkg.domainId]}
                alt={`${pkg.title} illustration`}
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-transparent"
              />
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-violet-electric/45 bg-violet-electric/15 px-3 py-1 font-mono text-xs uppercase tracking-wider text-violet-neon">
                  <Package className="h-3.5 w-3.5" /> Complete Semester Package
                </span>
                <AvailabilityBadge
                  available={pkg.isAvailable}
                  label={pkg.availabilityLabel}
                />
              </div>

              <h1 className="type-h2 mt-4 font-display font-bold uppercase leading-tight tracking-wide text-white">
                {pkg.title}
              </h1>

              <p className="type-lead mt-3 text-steel-200">
                {pkg.description}
              </p>

              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-white/15 bg-void/75 p-4">
                  <p className="font-mono text-2xl font-bold text-white">
                    {pkg.totalSubjects}
                  </p>
                  <p className="text-xs uppercase tracking-wider text-steel-300">
                    Subjects
                  </p>
                </div>
                <div className="rounded-xl border border-white/15 bg-void/75 p-4">
                  <p className="font-mono text-2xl font-bold text-cyan-neon">
                    {pkg.publishedSubjectsCount}
                  </p>
                  <p className="text-xs uppercase tracking-wider text-steel-300">
                    Published PDFs
                  </p>
                </div>
                <div className="rounded-xl border border-white/15 bg-void/75 p-4">
                  <p className="font-mono text-2xl font-bold text-violet-neon">
                    {formatINR(pkg.individualTotalValue)}
                  </p>
                  <p className="text-xs uppercase tracking-wider text-steel-300">
                    Indiv. Value
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Disclosed Subject Contents */}
          <div className="cyber-panel p-6 sm:p-7">
            <h2 className="font-display text-lg font-bold uppercase tracking-wider text-white">
              Included Subjects ({pkg.totalSubjects})
            </h2>
            <p className="mt-1 text-sm text-steel-400">
              A complete semester package is published only when every subject listed
              below has its actual suggestion PDF ready for manual delivery.
            </p>
            <ul className="mt-5 space-y-2.5">
              {pkg.includedSubjects.map((s) => (
                <li
                  key={s.subjectId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-void/65 px-4 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-cyan-neon">
                        {s.paperCode}
                      </span>
                      <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-steel-300">
                        {s.paperType}
                      </span>
                    </div>
                    <p className="mt-0.5 font-sans text-base font-medium text-white">
                      {s.paperName}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="block font-mono text-xs text-steel-400">
                      Indiv: {formatINR(s.individualPrice)}
                    </span>
                    {s.isPublished ? (
                      <span className="mt-0.5 inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase text-[#22C55E]">
                        <CheckCircle2 className="h-3 w-3 text-[#16A34A]" /> PDF Available
                      </span>
                    ) : (
                      <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-[#16A34A]/75 bg-[#16A34A]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#22C55E]">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#16A34A] shadow-[0_0_8px_#16A34A]" />
                        PDF Pending
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-24">
            <PackagePurchasePanel pkg={pkg} />
          </div>
        </aside>
      </div>
    </div>
  );
}
