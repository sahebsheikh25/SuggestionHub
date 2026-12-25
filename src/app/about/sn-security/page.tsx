import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { BRAND } from "@/config/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { BrandSceneAccent } from "@/components/three/BrandSceneAccent";

export const metadata: Metadata = {
  title: `About ${BRAND.parentBrand}`,
  description: `Learn about ${BRAND.parentBrand}, the team operating ${BRAND.name}.`,
};

export default function AboutSnSecurityPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/about"
        className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-steel-400 transition-colors hover:text-cyan-neon"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to About {BRAND.name}
      </Link>

      <div className="mt-6 grid items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <SectionHeader
            eyebrow={BRAND.footerMotto}
            title="About"
            highlight={BRAND.parentBrand}
            description={`The brand and team behind ${BRAND.name} — committed to clear engineering preparation, honest communication, and manual order verification.`}
          />
        </div>
        <div className="lg:col-span-4">
          <BrandSceneAccent variant="shield" className="h-36 w-full sm:h-44" />
        </div>
      </div>

      <div className="cyber-panel mt-8 space-y-6 p-7 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cyan-neon/40 bg-cyan-neon/10 text-cyan-neon">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold uppercase tracking-wider text-white">
              Security-First Mindset
            </h2>
            <p className="mt-2 text-base leading-relaxed text-steel-300">
              {BRAND.parentBrand} powers {BRAND.name} with a focus on data minimization:
              checkout collects only the academic and contact details required to verify
              your UPI payment and deliver your purchased PDFs manually.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4 border-t border-white/10 pt-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-violet-electric/40 bg-violet-electric/10 text-violet-neon">
            <Lock className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold uppercase tracking-wider text-white">
              Direct Verification, Zero Shortcuts
            </h2>
            <p className="mt-2 text-base leading-relaxed text-steel-300">
              We never collect passwords, identity documents, or card details, and we
              never expose paid PDFs at public URLs. Every payment is manually matched
              against actual bank credit before delivery.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 border-t border-white/10 pt-6">
          <Link href="/contact" className="cyber-btn-primary py-3 text-xs">
            Contact Support
          </Link>
          <Link href="/domains/cse-cs/7" className="cyber-btn-secondary py-3 text-xs">
            Browse CSE-CS Sem 7
          </Link>
        </div>
      </div>
    </div>
  );
}
