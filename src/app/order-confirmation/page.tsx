import type { Metadata } from "next";
import { OrderConfirmationClient } from "@/components/checkout/OrderConfirmationClient";

export const metadata: Metadata = {
  title: "Order Confirmation",
  description:
    "Order confirmation and pending manual payment verification status for SuggestionHub.",
};

export default function OrderConfirmationPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <OrderConfirmationClient />
    </div>
  );
}
