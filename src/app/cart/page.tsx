import type { Metadata } from "next";
import { CartClient } from "@/components/cart/CartClient";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description:
    "Review your selected MAKAUT B.Tech subject suggestions and complete semester packages.",
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Digital Cart"
        title="Your Shopping"
        highlight="Cart"
        description="Cart items persist in your browser via localStorage. Pricing and duplicate/package conflicts are always validated against the authoritative catalog."
      />
      <div className="mt-10">
        <CartClient />
      </div>
    </div>
  );
}
