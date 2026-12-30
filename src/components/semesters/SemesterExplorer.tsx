"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Layers, PackageCheck } from "lucide-react";
import { useEffect, useRef } from "react";
import { getSemesterOverviews } from "@/data/catalog";
import { AvailabilityBadge } from "@/components/ui/AvailabilityBadge";
import { TiltCard } from "@/components/ui/TiltCard";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

gsap.registerPlugin(ScrollTrigger);

export function SemesterExplorer() {
  const semesters = getSemesterOverviews();
  const prefersReduced = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReduced || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".sem-timeline-beam-h",
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "power2.out",
          transformOrigin: "left center",
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top 80%",
            end: "center 48%",
            scrub: 0.6,
          },
        }
      );

      gsap.fromTo(
        ".sem-timeline-beam-v",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "power2.out",
          transformOrigin: "top center",
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top 82%",
            end: "bottom 55%",
            scrub: 0.6,
          },
        }
      );
    }, rootRef);
    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <div ref={rootRef} className="relative space-y-6">
      {/* Desktop horizontal 8-node interactive timeline rail */}
      <div className="relative hidden items-center justify-between px-4 py-3 lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-10 right-10 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-white/10"
        >
          <div className="sem-timeline-beam-h h-full w-full rounded-full bg-gradient-to-r from-[#20D9FF] via-[#9875FF] to-[#FF8A24] shadow-[0_0_14px_rgba(32,217,255,0.55)]" />
        </div>

        {semesters.map((sem) => {
          const active = sem.totalSubjects > 0;
          const allReady = sem.status === "available";
          return (
            <Link
              key={sem.semester}
              href={`/semesters/${sem.semester}`}
              aria-label={`Browse ${sem.label} subjects`}
              className="group relative z-10 flex flex-col items-center gap-1.5"
            >
              <span
                className={`relative flex h-11 w-11 items-center justify-center rounded-full border-2 font-mono text-xs font-bold transition-all duration-300 group-hover:scale-110 ${
                  allReady
                    ? "border-emerald-400 bg-[#090D18] text-emerald-300 shadow-[0_0_22px_rgba(52,211,153,0.45)]"
                    : active
                      ? "border-[#FF8A24] bg-[#090D18] text-[#FFAA45] shadow-[0_0_22px_rgba(255,138,36,0.45)]"
                      : "border-[#20D9FF]/50 bg-[#090D18] text-[#20D9FF] group-hover:border-[#20D9FF]"
                }`}
              >
                {/* Orbital ring indicator */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -inset-1.5 rounded-full border border-dashed transition-opacity ${
                    active
                      ? "border-[#20D9FF]/70 opacity-100 animate-spin [animation-duration:12s]"
                      : "border-[#20D9FF]/40 opacity-0 group-hover:opacity-100"
                  }`}
                />
                0{sem.semester}
              </span>
              <span
                className={`font-mono text-[10px] font-bold uppercase tracking-wider ${
                  allReady ? "text-emerald-300" : active ? "text-[#FFAA45]" : "text-[#20D9FF]"
                }`}
              >
                {allReady ? "Ready" : active ? "Browse" : "Open"}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Responsive card grid (vertical glowing rail on mobile) */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-8 left-[21px] top-6 w-[2px] rounded-full bg-white/10 sm:hidden"
        >
          <div className="sem-timeline-beam-v h-full w-full rounded-full bg-gradient-to-b from-[#20D9FF] via-[#9875FF] to-[#FF8A24]" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {semesters.map((sem, index) => {
            const hasSubjects = sem.totalSubjects > 0;
            const isFullyAvailable = sem.status === "available";
            const publishPercent =
              sem.totalSubjects > 0
                ? Math.round((sem.publishedSubjects / sem.totalSubjects) * 100)
                : 0;

            return (
              <motion.div
                key={sem.semester}
                initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.28) }}
                className="relative pl-12 sm:pl-0"
              >
                {/* Mobile timeline node */}
                <span
                  aria-hidden="true"
                  className={`absolute left-1 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 font-mono text-xs font-bold sm:hidden ${
                    hasSubjects
                      ? "border-[#FF8A24] bg-[#090D18] text-[#FFAA45] shadow-[0_0_14px_rgba(255,138,36,0.5)]"
                      : "border-white/25 bg-[#090D18] text-[#B8C3D9]"
                  }`}
                >
                  0{sem.semester}
                </span>

                <TiltCard maxTilt={5} className="h-full">
                  <Link
                    href={`/semesters/${sem.semester}`}
                    className={`group flex h-full flex-col justify-between rounded-2xl border p-5 backdrop-blur-xl transition-all duration-300 ${
                      hasSubjects
                        ? "border-[#FF8A24]/55 bg-[#0b1326]/95 shadow-[0_0_26px_rgba(255,138,36,0.18)] hover:-translate-y-1 hover:border-[#FFAA45] hover:shadow-[0_0_32px_rgba(255,138,36,0.34)]"
                        : "border-white/15 bg-[#090D18]/85 hover:-translate-y-0.5 hover:border-[#20D9FF]/50 hover:shadow-neon-cyan"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className={`relative hidden h-11 w-11 items-center justify-center rounded-xl border font-display text-lg font-bold transition-all sm:flex ${
                            hasSubjects
                              ? "border-[#FF8A24]/70 bg-gradient-to-br from-[#FF8A24]/25 to-[#20D9FF]/15 text-[#FFAA45] shadow-[0_0_16px_rgba(255,138,36,0.35)]"
                              : "border-[#20D9FF]/35 bg-gradient-to-br from-[#20D9FF]/10 to-[#9875FF]/15 text-[#20D9FF] group-hover:border-[#20D9FF]"
                          }`}
                        >
                          0{sem.semester}
                        </div>
                        <AvailabilityBadge
                          available={isFullyAvailable}
                          label={
                            isFullyAvailable
                              ? "PDFs Ready"
                              : hasSubjects
                                ? `${sem.totalSubjects} Subjects`
                                : "Open"
                          }
                        />
                      </div>

                      <h3 className="type-h3 mt-4 font-display font-bold uppercase tracking-wider text-[#F5F7FF]">
                        {sem.label}
                      </h3>

                      <div className="mt-3 space-y-2 text-sm text-[#B8C3D9]">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-2">
                            <Layers className="h-4 w-4 text-[#20D9FF]" />
                            Listed Subjects
                          </span>
                          <span className="font-mono font-bold text-[#F5F7FF]">
                            {sem.totalSubjects}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Available PDFs</span>
                          <span className="font-mono font-bold text-[#22C55E]">
                            {sem.publishedSubjects}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-2">
                            <PackageCheck className="h-4 w-4 text-[#9875FF]" />
                            Packages
                          </span>
                          <span className="font-mono text-xs text-[#F5F7FF]">
                            {sem.availablePackages > 0
                              ? `${sem.availablePackages} Ready`
                              : hasSubjects
                                ? `${sem.totalPackagesDefined} Listed`
                                : "—"}
                          </span>
                        </div>
                      </div>

                      {/* Readiness bar */}
                      <div className="mt-4">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#20D9FF] to-[#FF8A24] transition-all duration-500"
                            style={{ width: `${publishPercent}%` }}
                          />
                        </div>
                        <p className="mt-1.5 font-mono text-[11px] uppercase tracking-wider text-[#B8C3D9]">
                          {sem.publishedSubjects > 0
                            ? `${publishPercent}% PDFs Verified`
                            : hasSubjects
                              ? "PDF Verification Pending"
                              : "Syllabus Verification Pending"}
                        </p>
                      </div>

                      {sem.domainsWithSubjects.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {sem.domainsWithSubjects.map((domainId) => (
                            <span
                              key={domainId}
                              className="rounded-md border border-[#9875FF]/45 bg-[#9875FF]/15 px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#d4c5ff]"
                            >
                              {domainId.toUpperCase()}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div
                      className={`mt-5 flex items-center justify-between border-t border-white/15 pt-3 font-mono text-xs font-semibold uppercase tracking-widest ${
                        hasSubjects ? "text-[#FFAA45]" : "text-[#20D9FF]"
                      }`}
                    >
                      <span>Browse Subjects</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
