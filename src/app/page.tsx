import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, Send, ShieldCheck, Users } from "lucide-react";
import { BRAND, SUPPORT_CONFIG } from "@/config/site";
import { INDIVIDUAL_PRODUCTS } from "@/data/products";
import { HeroSection } from "@/components/hero/HeroSection";
import { KnowledgePortalIntro } from "@/components/hero/KnowledgePortalIntro";
import { ExamPrepBanner } from "@/components/ui/ExamPrepBanner";
import { PricingComparisonSection } from "@/components/home/PricingComparisonSection";
import { SampleBookletShowcase } from "@/components/home/SampleBookletShowcase";
import { DomainCards } from "@/components/domains/DomainCards";
import { DomainNetworkGlobeStage } from "@/components/domains/DomainNetworkGlobeStage";
import { SemesterExplorer } from "@/components/semesters/SemesterExplorer";
import { ProductCard } from "@/components/products/ProductCard";
import { ScrollShowcase } from "@/components/home/ScrollShowcase";
import { SnSecurityPromoSection } from "@/components/home/SnSecurityPromoSection";
import { StudentReviewsSection } from "@/components/reviews/StudentReviewsSection";
import { SectionHeader } from "@/components/ui/SectionHeader";

export default function HomePage() {
  const featuredSubjects = INDIVIDUAL_PRODUCTS.slice(0, 6);

  return (
    <div className="space-y-20 pb-10 sm:space-y-24">
      {/* First-visit cinematic opening animation (homepage only; never blocks checkout) */}
      <KnowledgePortalIntro />

      {/* Immediately usable cinematic full-screen 3D open-book hero */}
      <HeroSection />

      {/* Exam-Focused Preparation Highlight Banner (honest fallback — no unverified %) */}
      <ExamPrepBanner />

      {/* Hinglish Budget Offer Section: ₹29 (+ FREE Micro) & ₹149 Semester Bundle */}
      <PricingComparisonSection />

      {/* Realistic Colorful A4 Sample Booklet Showcase */}
      <SampleBookletShowcase />

      {/* Domain Portal Section */}
      <section
        id="explore-domain"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#FFAA45]">
              <span className="h-2 w-2 rounded-full bg-[#FF8A24] shadow-[0_0_10px_rgba(255,138,36,0.8)]" />
              ACADEMIC TRACKS
            </div>
            <h2 className="type-h2 mt-2 font-display font-bold uppercase tracking-wide text-[#F5F7FF]">
              Explore Your{" "}
              <span className="bg-gradient-to-r from-[#FF8A24] via-[#FFC15A] to-[#20D9FF] bg-clip-text text-transparent">
                Domain
              </span>
            </h2>
            <p className="type-lead mt-1.5 text-[#B8C3D9]">
              Choose your academic path.
            </p>
            <div
              aria-hidden="true"
              className="mt-3 h-[2px] w-36 rounded-full bg-gradient-to-r from-[#FF8A24] via-[#20D9FF] to-transparent shadow-[0_0_12px_rgba(32,217,255,0.45)]"
            />
          </div>
          <Link href="/domains" className="cyber-btn-secondary shrink-0 py-2.5">
            All Domains <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <DomainNetworkGlobeStage />
        <div className="mt-6">
          <DomainCards />
        </div>
      </section>

      {/* Semester Exploration Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeader
            eyebrow="Interactive Timeline"
            title="Your Semester."
            highlight="Your Preparation."
            description="Browse all eight semesters and check real subject listings and package availability."
          />
          <Link href="/semesters" className="cyber-btn-secondary shrink-0 py-2.5">
            Explore Semesters <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8">
          <SemesterExplorer />
        </div>
      </section>

      {/* Featured Suggestions Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeader
            eyebrow="Subject Library"
            title="Prepare"
            highlight="Smarter"
            description="₹29 Complete Subject Suggestions (with FREE Micro Suggestion notes) and ₹149 complete semester bundles."
          />
          <Link href="/subjects" className="cyber-btn-secondary shrink-0 py-2.5">
            View All Subjects <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {featuredSubjects.length === 0 ? (
          <div className="cyber-panel mt-8 p-10 text-center">
            <p className="font-display text-base uppercase tracking-wider text-white">
              No featured subjects listed yet
            </p>
            <p className="mt-2 text-sm text-steel-300">
              Subjects will appear here once added to the verified catalog.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredSubjects.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Why Choose SuggestionHub + How It Works */}
      <ScrollShowcase />

      {/* SN Security Community Promotion (Telegram + YouTube) */}
      <SnSecurityPromoSection />

      {/* Student Reviews Section (live approved reviews via Google Apps Script) */}
      <StudentReviewsSection />

      {/* SN Security Brand Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-cyan-neon/30 bg-gradient-to-br from-navy-900/90 via-navy-950/95 to-void p-5 shadow-neon-cyan sm:p-10 lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-cyan-neon/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-violet-electric/20 blur-3xl"
          />

          <div className="relative grid min-w-0 items-center gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="min-w-0 lg:col-span-7">
              <span className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-cyan-neon/35 bg-cyan-neon/10 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-neon sm:text-[11px] sm:tracking-[0.2em]">
                <ShieldCheck className="h-4 w-4 shrink-0" /> {BRAND.signature}
              </span>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.18em] text-violet-neon sm:text-xs sm:tracking-[0.24em]">
                {BRAND.footerMotto}
              </p>
              <h2 className="type-h2 mt-2 break-words font-display font-bold uppercase tracking-wide text-white">
                {BRAND.parentBrand}
              </h2>
              <p className="type-lead mt-3 max-w-xl break-words text-steel-200">
                Building digital experiences that make learning and technology more
                accessible.
              </p>
            </div>

            <div className="grid min-w-0 gap-3 lg:col-span-5">
              <a
                href={`mailto:${SUPPORT_CONFIG.email}`}
                className="group flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-white/15 bg-void/75 px-3.5 py-3 transition-colors hover:border-cyan-neon/50 sm:px-4 sm:py-3.5"
              >
                <span className="flex min-w-0 flex-1 items-center gap-3">
                  <Mail className="h-5 w-5 shrink-0 text-cyan-neon" />
                  <span className="min-w-0 truncate font-mono text-xs text-white sm:text-sm">
                    {SUPPORT_CONFIG.email}
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-steel-400 group-hover:text-cyan-neon" />
              </a>

              <a
                href={SUPPORT_CONFIG.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-white/15 bg-void/75 px-3.5 py-3 transition-colors hover:border-sky-400/50 sm:px-4 sm:py-3.5"
              >
                <span className="flex min-w-0 flex-1 items-center gap-3">
                  <Send className="h-5 w-5 shrink-0 text-sky-400" />
                  <span className="min-w-0 truncate font-mono text-xs text-white sm:text-sm">
                    Telegram — @tmsnsecurity
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-steel-400 group-hover:text-sky-400" />
              </a>

              <a
                href={SUPPORT_CONFIG.telegramCommunity}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-violet-electric/40 bg-violet-electric/10 px-3.5 py-3 transition-colors hover:border-cyan-neon/50 sm:px-4 sm:py-3.5"
              >
                <span className="flex min-w-0 flex-1 items-center gap-3">
                  <Users className="h-5 w-5 shrink-0 text-violet-neon" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-xs font-bold uppercase text-violet-neon">
                      Telegram Community
                    </span>
                    <span className="block break-words text-xs leading-snug text-steel-100">
                      {SUPPORT_CONFIG.communityMessage}
                    </span>
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-steel-300 group-hover:text-cyan-neon" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
