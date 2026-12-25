import type { Metadata } from "next";
import { BRAND, PRICING } from "@/config/site";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: `Terms and conditions for purchasing examination suggestions on ${BRAND.name}.`,
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Legal & Usage"
        title="Terms &"
        highlight="Conditions"
        description={`Please review these terms before ordering from ${BRAND.name}, powered by ${BRAND.parentBrand}.`}
      />

      <div className="cyber-panel mt-8 space-y-7 p-7 text-base leading-relaxed text-steel-200 sm:p-9">
        <section>
          <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
            1. Digital Products & Pricing
          </h2>
          <p className="mt-2">
            {BRAND.name} offers exactly two digital product types: Individual Subject
            Suggestions (₹{PRICING.INDIVIDUAL_SUBJECT_PRICE} per subject) and Complete
            Semester Packages (₹{PRICING.COMPLETE_PACKAGE_PRICE} per complete published
            semester catalog). Prices displayed on the live catalog are authoritative.
          </p>
        </section>

        <section>
          <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
            2. Payment Verification
          </h2>
          <p className="mt-2">
            All payments are completed through the owner&apos;s personal UPI details.
            Providing a UTR reference does not automatically confirm payment. Orders remain
            in &ldquo;Pending Verification&rdquo; status until actual credit is confirmed in
            the owner&apos;s UPI/bank application.
          </p>
        </section>

        <section>
          <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
            3. Manual Delivery & Personal Use
          </h2>
          <p className="mt-2">
            Purchased PDFs are delivered manually via Email or WhatsApp after payment
            verification and are intended solely for the buyer&apos;s personal exam
            preparation. Unauthorized redistribution or resale is prohibited.
          </p>
        </section>

        <section>
          <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
            4. Academic Disclaimer
          </h2>
          <p className="mt-2">
            Suggestions are study preparation aids and do not guarantee specific exam
            questions or marks. Listed subject sets are not represented as complete
            official MAKAUT curricula.
          </p>
        </section>
      </div>
    </div>
  );
}
