import type { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Complete your MAKAUT suggestion order with personal UPI payment and manual verification by SN Security.",
};

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Manual Verification Checkout"
        title="Complete Your"
        highlight="Order"
        description="Fill in your required student and delivery details, complete personal UPI payment for the exact payable amount, enter your UTR reference, and submit."
      />
      <div className="mt-10">
        <CheckoutClient />
      </div>
    </div>
  );
}
