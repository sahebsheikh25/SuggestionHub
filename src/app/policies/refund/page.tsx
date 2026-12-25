import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/config/site";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: `Refund and cancellation policy for digital suggestion orders on ${BRAND.name}.`,
};

export default function RefundPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Legal & Orders"
        title="Refund"
        highlight="Policy"
        description={`Refund and cancellation guidelines for ${BRAND.name} digital products.`}
      />

      <div className="cyber-panel mt-8 space-y-7 p-7 text-base leading-relaxed text-steel-200 sm:p-9">
        <section>
          <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
            1. Digital Product Fulfillment
          </h2>
          <p className="mt-2">
            Because examination suggestion PDFs are digital documents delivered directly
            via Email or WhatsApp, orders cannot generally be returned or refunded once
            the correct PDF files have been verified and delivered.
          </p>
        </section>

        <section>
          <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
            2. Eligible Refund Cases
          </h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>Verified duplicate payment made for the same order reference.</li>
            <li>Verified payment where the requested PDF cannot be delivered.</li>
            <li>Verified overpayment above the exact catalog payable amount.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
            3. Unverified Payments & Cancellations
          </h2>
          <p className="mt-2">
            If you wish to cancel before manual delivery, contact {BRAND.parentBrand}{" "}
            with your order reference and UTR. No order is refunded based on an
            unverified screenshot or UTR alone; bank confirmation is required.
          </p>
        </section>

        <section>
          <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
            4. How to Request Help
          </h2>
          <p className="mt-2">
            Reach out via the official support details listed on our{" "}
            <Link href="/contact" className="text-cyan-neon hover:underline">
              Contact & Support
            </Link>{" "}
            page once live contacts are configured.
          </p>
        </section>
      </div>
    </div>
  );
}
