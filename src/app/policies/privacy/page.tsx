import type { Metadata } from "next";
import { BRAND } from "@/config/site";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy policy describing how ${BRAND.name} handles student checkout details.`,
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Legal & Data Handling"
        title="Privacy"
        highlight="Policy"
        description={`Effective for ${BRAND.name}, powered by ${BRAND.parentBrand}.`}
      />

      <div className="cyber-panel mt-8 space-y-7 p-7 text-base leading-relaxed text-steel-200 sm:p-9">
        <section>
          <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
            1. Information We Collect
          </h2>
          <p className="mt-2">
            When you place an order at checkout, we collect only the information required
            to verify payment and deliver your digital PDFs manually: Full Name,
            Department, Semester, Academic Year, Mobile Number, Email Address, selected
            products, and your UPI UTR / transaction reference. We do not collect
            passwords, home addresses, dates of birth, card details, or identity documents.
          </p>
        </section>

        <section>
          <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
            2. Browser Local Storage
          </h2>
          <p className="mt-2">
            Your shopping cart uses browser <code>localStorage</code> solely to remember
            selected product IDs across refreshes on the same device. Temporary order
            confirmation snapshots use <code>sessionStorage</code>. These client-side
            stores do not create permanent user accounts or cross-device order history.
          </p>
        </section>

        <section>
          <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
            3. How We Use Order Details
          </h2>
          <p className="mt-2">
            Submitted details are used solely by {BRAND.parentBrand} to verify UPI credit,
            maintain order records, communicate order status, and deliver purchased PDFs
            via Email or WhatsApp. We do not sell student contact details to third parties.
          </p>
        </section>

        <section>
          <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
            4. Security Notice
          </h2>
          <p className="mt-2">
            This platform operates with a frontend-first order collection workflow without
            customer authentication. Avoid entering sensitive personal information beyond
            the requested checkout fields.
          </p>
        </section>
      </div>
    </div>
  );
}
