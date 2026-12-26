import { PRICING } from "@/config/site";
import type { CatalogProduct, SemesterPackageProduct } from "@/types/product";

export function formatINR(amount: number): string {
  return `${PRICING.CURRENCY_SYMBOL}${Math.round(amount)}`;
}

export function getAuthoritativePrice(product: CatalogProduct): number {
  if (product.type === "package") return PRICING.COMPLETE_PACKAGE_PRICE;
  if (product.type === "micro_suggestion") return PRICING.MICRO_SUGGESTION_PRICE;
  return PRICING.INDIVIDUAL_SUBJECT_PRICE;
}

export function calculatePackageValue(pkg: SemesterPackageProduct) {
  const individualTotal = pkg.includedSubjects.length * PRICING.INDIVIDUAL_SUBJECT_PRICE;
  const packagePrice = PRICING.COMPLETE_PACKAGE_PRICE;
  const savings = individualTotal - packagePrice;

  return {
    individualTotal,
    packagePrice,
    savings,
    hasPositiveSavings: savings > 0,
    isIndividualCheaper: savings < 0,
    savingsPercent: savings > 0 ? Math.round((savings / individualTotal) * 100) : 0,
  };
}
