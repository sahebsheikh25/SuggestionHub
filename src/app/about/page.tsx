import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpenCheck, ShieldCheck, Target } from "lucide-react";
import { BRAND, PRICING } from "@/config/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { BrandSceneAccent } from "@/components/three/BrandSceneAccent";
import { MotionSection } from "@/components/ui/MotionSection";

export const metadata: Metadata = {
  title: `About ${BRAND.name}`,
  description: `Learn about ${BRAND.name}, powered by ${BRAND.parentBrand}, built for MAKAUT B.Tech students.`,
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <SectionHeader
            eyebrow={BRAND.signature}
            title="About"
            highlight={BRAND.name}
            description={`${BRAND.tagline} A focused academic e-commerce platform built to help MAKAUT B.Tech students prepare systematically.`}
          />
        </div>
        <div className="lg:col-span-4">
          <BrandSceneAccent variant="shield" className="h-36 w-full sm:h-44" />
        </div>
      </div>

      <MotionSection className="mt-8 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: Target,
            title: "Focused Scope",
            body: "Subject suggestions are organized strictly by department (CSE, CSE-AI, CSE-CS) and semester so codes never collide or mislead.",
          },
          {
            icon: BookOpenCheck,
            title: "Honest Catalog",
            body: "No invented paper codes, fake testimonials, or fake PDFs. Subjects remain Coming Soon until real owner-supplied PDFs are ready.",
          },
          {
            icon: ShieldCheck,
            title: "Transparent Pricing",
            body: `Individual suggestions are fixed at ₹${PRICING.INDIVIDUAL_SUBJECT_PRICE} and complete semester packages at ₹${PRICING.COMPLETE_PACKAGE_PRICE}.`,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="cyber-panel p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-neon/35 bg-cyan-neon/10 text-cyan-neon">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-lg font-bold uppercase tracking-wider text-white">
                {item.title}
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-steel-300">{item.body}</p>
            </div>
          );
        })}
      </MotionSection>

      <div className="cyber-panel mt-8 p-7 sm:p-8">
        <h2 className="font-display text-xl font-bold uppercase tracking-wider text-white">
          How Delivery & Verification Work
        </h2>
        <p className="mt-3 text-base leading-relaxed text-steel-200">
          Orders are placed directly through {BRAND.name} and paid via personal UPI.
          After you submit your transaction reference (UTR), {BRAND.parentBrand} checks
          actual payment credit in their UPI/bank application and delivers purchased PDFs
          manually via Email or WhatsApp.
        </p>
        <p className="mt-3 text-[15px] leading-relaxed text-steel-300">
          Note: {BRAND.name} currently operates without customer accounts, automated
          payment gateways, or instant unverified downloads.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/about/sn-security" className="cyber-btn-secondary py-3 text-xs">
            About {BRAND.parentBrand} <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/subjects" className="cyber-btn-primary py-3 text-xs">
            Explore Subjects
          </Link>
        </div>
      </div>
    </div>
  );
}
