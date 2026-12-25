import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Mail, Send, Users } from "lucide-react";
import { BRAND, SUPPORT_CONFIG } from "@/config/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { BrandSceneAccent } from "@/components/three/BrandSceneAccent";
import { MotionSection } from "@/components/ui/MotionSection";

export const metadata: Metadata = {
  title: "Contact & Support",
  description: `Official support, Email, Telegram, and community channels for ${BRAND.name} (${BRAND.signature}).`,
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <SectionHeader
            eyebrow={BRAND.signature}
            title="Contact &"
            highlight="SN Security Community"
            description="Reach out for manual UPI payment verification, PDF delivery support, or join our Telegram community for free Udemy courses."
          />
        </div>
        <div className="lg:col-span-4">
          <BrandSceneAccent variant="shield" className="h-36 w-full sm:h-44" />
        </div>
      </div>

      <MotionSection className="mt-8 grid gap-5 md:grid-cols-3">
        {/* Email */}
        <a
          href={`mailto:${SUPPORT_CONFIG.email}`}
          className="group cyber-panel cyber-panel-hover flex flex-col justify-between p-6"
        >
          <div>
            <div className="flex items-center justify-between">
              <Mail className="h-7 w-7 text-cyan-neon" />
              <ArrowUpRight className="h-4 w-4 text-steel-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-neon" />
            </div>
            <h2 className="mt-4 font-display text-base font-bold uppercase tracking-wider text-white">
              Email Support
            </h2>
            <p className="mt-2 break-all font-mono text-sm text-cyan-neon">
              {SUPPORT_CONFIG.email}
            </p>
          </div>
          <p className="mt-3 text-sm text-steel-300">
            Primary channel for PDF delivery and order reference inquiries.
          </p>
        </a>

        {/* Telegram Support */}
        <a
          href={SUPPORT_CONFIG.telegram}
          target="_blank"
          rel="noopener noreferrer"
          className="group cyber-panel cyber-panel-hover flex flex-col justify-between p-6"
        >
          <div>
            <div className="flex items-center justify-between">
              <Send className="h-7 w-7 text-sky-400" />
              <ArrowUpRight className="h-4 w-4 text-steel-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sky-400" />
            </div>
            <h2 className="mt-4 font-display text-base font-bold uppercase tracking-wider text-white">
              Telegram
            </h2>
            <p className="mt-2 break-all font-mono text-sm text-sky-300">
              @tmsnsecurity
            </p>
          </div>
          <p className="mt-3 text-sm text-steel-300">
            Direct Telegram contact for order assistance and updates.
          </p>
        </a>

        {/* Telegram Community */}
        <a
          href={SUPPORT_CONFIG.telegramCommunity}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-violet-electric/45 bg-gradient-to-br from-navy-900/90 via-navy-950/95 to-void p-6 shadow-neon-violet transition-all hover:-translate-y-0.5 hover:border-cyan-neon/55"
        >
          <div>
            <div className="flex items-center justify-between">
              <Users className="h-7 w-7 text-violet-neon" />
              <ArrowUpRight className="h-4 w-4 text-steel-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-neon" />
            </div>
            <h2 className="mt-4 font-display text-base font-bold uppercase tracking-wider text-white">
              Telegram Community
            </h2>
            <p className="mt-2 break-all font-mono text-sm text-violet-neon">
              @sncomunity
            </p>
          </div>
          <p className="mt-3 text-sm font-medium text-steel-100">
            {SUPPORT_CONFIG.communityMessage}
          </p>
        </a>
      </MotionSection>

      {/* Brand Footer Callout */}
      <div className="cyber-panel mt-8 space-y-4 p-6 text-sm leading-relaxed text-steel-200 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
            Important Support Information
          </h2>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-neon">
            {BRAND.footerMotto}
          </span>
        </div>
        <p>
          <strong className="text-white">Manual Payment Verification:</strong> Submitting
          a UTR reference does not automatically verify payment. SN Security verifies
          actual credit inside their UPI/bank account before approving an order.
        </p>
        <p>
          <strong className="text-white">Manual PDF Delivery:</strong> After verification
          is approved, purchased PDFs are sent manually to the Email address or contact
          channel submitted at checkout.
        </p>
        <p>
          <strong className="text-white">Policies:</strong> Review our{" "}
          <Link href="/policies/refund" className="text-cyan-neon hover:underline">
            Refund Policy
          </Link>{" "}
          and{" "}
          <Link href="/policies/terms" className="text-cyan-neon hover:underline">
            Terms &amp; Conditions
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
