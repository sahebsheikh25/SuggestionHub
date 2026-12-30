import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, PackageCheck } from "lucide-react";
import { SEMESTERS } from "@/config/site";
import { DOMAINS, getDomainById } from "@/data/domains";
import { getSubjectsByDomainAndSemester } from "@/data/subjects";
import { getPackageForDomainSemester } from "@/data/packages";
import { AvailabilityBadge } from "@/components/ui/AvailabilityBadge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SelectionContextTracker } from "@/components/providers/SelectionContextTracker";
import type { DomainId } from "@/types/academic";

const DOMAIN_IMAGES: Record<DomainId, string> = {
  cse: "/assets/images/track-cse.jpg",
  "cse-ai": "/assets/images/track-cse-ai.jpg",
  "cse-cs": "/assets/images/track-cse-cs.jpg",
};

export function generateStaticParams() {
  return DOMAINS.map((domain) => ({ domain: domain.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ domain: string }>;
}): Promise<Metadata> {
  const { domain: domainId } = await params;
  const domain = getDomainById(domainId);
  if (!domain) return { title: "Domain Not Found" };
  return {
    title: `${domain.code} — ${domain.name}`,
    description: domain.description,
  };
}

export default async function DomainDetailPage({
  params,
}: {
  params: Promise<{ domain: string }>;
}) {
  const { domain: domainId } = await params;
  const domain = getDomainById(domainId);
  if (!domain) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SelectionContextTracker department={domain.code} />

      <Link
        href="/domains"
        className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-steel-400 transition-colors hover:text-cyan-neon"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Domains
      </Link>

      <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionHeader
            eyebrow={domain.subtitle}
            title={domain.code}
            highlight={domain.name}
            description={domain.description}
          />
        </div>
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-cyan-neon/25 bg-navy-950 shadow-glass lg:col-span-5">
          <Image
            src={DOMAIN_IMAGES[domain.id]}
            alt={`${domain.name} banner`}
            fill
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-tr from-obsidian/55 via-transparent to-transparent"
          />
        </div>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SEMESTERS.map((semester) => {
          const subjects = getSubjectsByDomainAndSemester(domain.id, semester);
          const publishedCount = subjects.filter((s) => s.isPublished).length;
          const pkg = getPackageForDomainSemester(domain.id, semester);
          const isReady = subjects.length > 0 && publishedCount === subjects.length;

          return (
            <Link
              key={semester}
              href={`/domains/${domain.id}/${semester}`}
              className="group cyber-panel cyber-panel-hover flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="font-display text-2xl font-bold text-cyan-neon">
                    S{semester}
                  </span>
                  <AvailabilityBadge
                    available={isReady}
                    label={
                      isReady
                        ? "PDFs Ready"
                        : subjects.length > 0
                          ? `${subjects.length} Subjects`
                          : "Browse"
                    }
                  />
                </div>
                <h3 className="mt-3 font-display text-base font-bold uppercase tracking-wider text-white">
                  Semester {semester}
                </h3>
                <div className="mt-3 space-y-1.5 text-sm text-steel-400">
                  <div className="flex justify-between">
                    <span>Listed Subjects</span>
                    <span className="font-mono font-bold text-white">{subjects.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Available PDFs</span>
                    <span className="font-mono font-bold text-[#22C55E]">{publishedCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1">
                      <PackageCheck className="h-3.5 w-3.5 text-violet-neon" /> Package
                    </span>
                    <span
                      className={
                        pkg?.isAvailable || pkg?.isOrderable
                          ? "font-mono text-xs font-semibold text-[#22C55E]"
                          : "font-mono text-xs text-steel-300"
                      }
                    >
                      {pkg?.isAvailable
                        ? "PDF Available (₹149)"
                        : pkg?.isOrderable
                          ? "Order Open (₹149)"
                          : "Pending"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[11px] uppercase tracking-wider text-cyan-neon">
                <span>Browse Subjects</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
