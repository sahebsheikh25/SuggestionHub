import type { DepartmentLabel, SemesterNumber } from "@/types/academic";
import { getAuthoritativePrice } from "./pricing";
import type {
  CartConflictNotice,
  CartLineItem,
  CartStorageItem,
  ReconciledCart,
} from "@/types/order";
import type { CatalogProduct, SemesterPackageProduct } from "@/types/product";

export const CART_STORAGE_KEY = "suggestion_cart_v1";

/**
 * Safely parse raw localStorage cart payload.
 * Never reads or trusts any price, title, or quantity field from storage.
 */
export function parseStoredCart(raw: string | null): CartStorageItem[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const cleaned: CartStorageItem[] = [];
    for (const entry of parsed) {
      if (
        entry &&
        typeof entry === "object" &&
        "productId" in entry &&
        typeof (entry as { productId: unknown }).productId === "string"
      ) {
        const productId = (entry as { productId: string }).productId.trim();
        const addedAtRaw = (entry as { addedAt?: unknown }).addedAt;
        const addedAt =
          typeof addedAtRaw === "string" && !Number.isNaN(Date.parse(addedAtRaw))
            ? addedAtRaw
            : new Date().toISOString();
        if (productId) {
          cleaned.push({ productId, addedAt });
        }
      }
    }
    return cleaned;
  } catch {
    return [];
  }
}

/**
 * Reconcile stored product IDs against the authoritative catalog.
 * - Drops unknown product IDs
 * - Drops unavailable (unpublished) products
 * - Enforces deduplication (quantity = 1 per digital product)
 * - Prevents double charging when a package covers individual subjects
 * - Calculates totals exclusively from authoritative catalog prices
 */
export function reconcileCart(
  storedItems: CartStorageItem[],
  catalog: CatalogProduct[]
): ReconciledCart {
  const catalogById = new Map(catalog.map((p) => [p.id, p]));
  const notices: CartConflictNotice[] = [];
  const seenIds = new Set<string>();

  const validEntries: Array<{ storage: CartStorageItem; product: CatalogProduct }> = [];

  for (const item of storedItems) {
    if (seenIds.has(item.productId)) {
      notices.push({
        type: "removed_duplicate",
        productId: item.productId,
        message: "Duplicate digital item removed — each suggestion is limited to quantity 1.",
      });
      continue;
    }

    const product = catalogById.get(item.productId);
    if (!product) {
      notices.push({
        type: "removed_unknown",
        productId: item.productId,
        message: item.productId.startsWith("micro-")
          ? "Micro Suggestion is now included FREE with every ₹29 Complete Subject Suggestion — no separate purchase needed."
          : "An unrecognized item was removed from your cart.",
      });
      continue;
    }

    if (!product.isOrderable) {
      notices.push({
        type: "removed_unavailable",
        productId: item.productId,
        message: `${product.title} is currently unavailable and was removed from your cart.`,
      });
      continue;
    }

    seenIds.add(item.productId);
    validEntries.push({ storage: item, product });
  }

  // Collect all subject IDs covered by any selected Complete Semester Package
  const coveredSubjectIds = new Set<string>();
  const packageBySubjectId = new Map<string, SemesterPackageProduct>();

  for (const entry of validEntries) {
    if (entry.product.type === "package") {
      for (const included of entry.product.includedSubjects) {
        coveredSubjectIds.add(included.subjectId);
        packageBySubjectId.set(included.subjectId, entry.product);
      }
    }
  }

  const finalItems: CartLineItem[] = [];
  let coveredIndividualSubjectCount = 0;

  for (const entry of validEntries) {
    if (entry.product.type === "individual" && coveredSubjectIds.has(entry.product.subjectId)) {
      const coveringPkg = packageBySubjectId.get(entry.product.subjectId);
      coveredIndividualSubjectCount += 1;
      notices.push({
        type: "covered_by_package",
        productId: entry.product.id,
        message: `${entry.product.paperName} (${entry.product.paperCode}) is already included in ${coveringPkg?.title ?? "your semester package"} — duplicate charge prevented.`,
      });
      continue;
    }

    finalItems.push({
      productId: entry.product.id,
      addedAt: entry.storage.addedAt,
      product: entry.product,
      quantity: 1,
      unitPrice: getAuthoritativePrice(entry.product),
    });
  }

  const subtotal = finalItems.reduce((sum, item) => sum + item.unitPrice, 0);
  const individualEquivalentTotal = finalItems.reduce((sum, item) => {
    if (item.product.type === "package") {
      return sum + item.product.individualTotalValue;
    }
    return sum + item.unitPrice;
  }, 0);

  const netSavings = Math.max(0, individualEquivalentTotal - subtotal);

  return {
    items: finalItems,
    itemCount: finalItems.length,
    subtotal,
    total: subtotal,
    notices,
    coveredIndividualSubjectCount,
    individualEquivalentTotal,
    netSavings,
  };
}

export interface AddToCartResult {
  nextItems: CartStorageItem[];
  added: boolean;
  notice?: CartConflictNotice;
  error?: string;
}

/**
 * Pure helper to add a product to cart while enforcing:
 * - Product must exist & be published
 * - No duplicates
 * - Adding an individual subject covered by a package in cart is blocked
 * - Adding a package removes any individual subjects from the same domain+semester
 */
export function addProductToCartState(
  currentItems: CartStorageItem[],
  productId: string,
  catalog: CatalogProduct[],
  nowIso: string = new Date().toISOString()
): AddToCartResult {
  const product = catalog.find((p) => p.id === productId);
  if (!product) {
    return {
      nextItems: currentItems,
      added: false,
      error: "This product could not be found in the catalog.",
    };
  }
  if (!product.isOrderable) {
    return {
      nextItems: currentItems,
      added: false,
      error: "This item is not currently open for orders.",
    };
  }

  if (currentItems.some((item) => item.productId === productId)) {
    return {
      nextItems: currentItems,
      added: false,
      error: "This item is already in your cart.",
    };
  }

  const catalogById = new Map(catalog.map((p) => [p.id, p]));

  if (product.type === "individual") {
    for (const item of currentItems) {
      const existing = catalogById.get(item.productId);
      if (
        existing?.type === "package" &&
        existing.includedSubjects.some((s) => s.subjectId === product.subjectId)
      ) {
        return {
          nextItems: currentItems,
          added: false,
          error: `Already included in "${existing.title}" in your cart.`,
        };
      }
    }

    return {
      nextItems: [...currentItems, { productId, addedAt: nowIso }],
      added: true,
    };
  }

  if (product.type === "micro_suggestion") {
    return {
      nextItems: [...currentItems, { productId, addedAt: nowIso }],
      added: true,
    };
  }

  // Product is a Complete Semester Package: replace any overlapping individual subjects
  const includedSubjectIds = new Set(product.includedSubjects.map((s) => s.subjectId));
  let replacedCount = 0;

  const filtered = currentItems.filter((item) => {
    const existing = catalogById.get(item.productId);
    if (existing?.type === "individual" && includedSubjectIds.has(existing.subjectId)) {
      replacedCount += 1;
      return false;
    }
    return true;
  });

  const nextItems = [...filtered, { productId, addedAt: nowIso }];
  return {
    nextItems,
    added: true,
    notice:
      replacedCount > 0
        ? {
            type: "replaced_by_package",
            productId,
            message: `${replacedCount} individual subject${replacedCount > 1 ? "s" : ""} replaced by ${product.title} to prevent double charging.`,
          }
        : undefined,
  };
}

export function removeProductFromCartState(
  currentItems: CartStorageItem[],
  productId: string
): CartStorageItem[] {
  return currentItems.filter((item) => item.productId !== productId);
}

/** Build flat comma-separated order summaries for Google Forms / Sheets */
export function summarizeCartForOrder(items: CartLineItem[]) {
  const hasIndividual = items.some((i) => i.product.type === "individual");
  const hasPackage = items.some((i) => i.product.type === "package");

  const productTypeSummary =
    hasIndividual && hasPackage
      ? "Mixed (Complete Subject Suggestion + Complete Semester Package — FREE Micro Included)"
      : hasPackage
        ? "Complete Semester Package (+ FREE Micro Suggestions)"
        : "Complete Subject Suggestion (+ FREE Micro Suggestion)";

  const subjectNames: string[] = [];
  const paperCodes: string[] = [];

  for (const item of items) {
    if (item.product.type === "package") {
      for (const s of item.product.includedSubjects) {
        subjectNames.push(
          `${s.paperName} [${item.product.department} Sem ${item.product.semester} Pkg + FREE Micro]`
        );
        paperCodes.push(s.paperCode);
      }
    } else if (item.product.type === "micro_suggestion") {
      subjectNames.push(`${item.product.paperName} [FREE Micro Suggestion]`);
      paperCodes.push(item.product.paperCode);
    } else {
      subjectNames.push(`${item.product.paperName} [+ FREE Micro Suggestion]`);
      paperCodes.push(item.product.paperCode);
    }
  }

  return {
    productTypeSummary,
    selectedSubjectsSummary: subjectNames.join(", "),
    paperCodesSummary: paperCodes.join(", "),
  };
}

export interface CartScope {
  departments: DepartmentLabel[];
  semesters: SemesterNumber[];
  hasSingleDepartment: boolean;
  hasSingleSemester: boolean;
  singleDepartment: DepartmentLabel | null;
  singleSemester: SemesterNumber | null;
  isMixed: boolean;
}

/**
 * Inspect department and semester consistency across all cart line items.
 * Google Forms / Sheets stores a single Department and single Semester per order row,
 * so mixed-branch or mixed-semester carts must be separated before checkout.
 */
export function getCartScope(items: CartLineItem[]): CartScope {
  const departments = Array.from(
    new Set(items.map((item) => item.product.department))
  ) as DepartmentLabel[];
  const semesters = Array.from(
    new Set(items.map((item) => item.product.semester))
  ).sort((a, b) => a - b) as SemesterNumber[];

  const hasSingleDepartment = departments.length === 1;
  const hasSingleSemester = semesters.length === 1;

  return {
    departments,
    semesters,
    hasSingleDepartment,
    hasSingleSemester,
    singleDepartment: hasSingleDepartment ? departments[0] : null,
    singleSemester: hasSingleSemester ? semesters[0] : null,
    isMixed: departments.length > 1 || semesters.length > 1,
  };
}

/**
 * Ensure the submitted checkout Department & Semester match the ordered cart items
 * authoritatively so a student cannot accidentally route e.g. Regular CSE HSMC701
 * to CSE-CS HSMC701 (or submit ambiguous multi-branch paper codes in one row).
 */
export function validateOrderScopeMatch(
  items: CartLineItem[],
  formDepartment: DepartmentLabel | "",
  formSemester: SemesterNumber | ""
): { ok: true; department: DepartmentLabel; semester: SemesterNumber } | { ok: false; message: string } {
  if (items.length === 0) {
    return {
      ok: false,
      message: "Your cart is empty. Add suggestions before checking out.",
    };
  }

  const scope = getCartScope(items);
  if (scope.departments.length > 1) {
    return {
      ok: false,
      message: `Your cart mixes subjects from multiple departments (${scope.departments.join(", ")}). Please submit separate orders per department so the exact branch PDF is delivered.`,
    };
  }
  if (scope.semesters.length > 1) {
    return {
      ok: false,
      message: `Your cart mixes subjects from multiple semesters (Sem ${scope.semesters.join(", Sem ")}). Please submit separate orders per semester so the exact semester PDF is delivered.`,
    };
  }

  const expectedDept = scope.singleDepartment!;
  const expectedSem = scope.singleSemester!;

  if (formDepartment !== expectedDept) {
    return {
      ok: false,
      message: `Selected department (${formDepartment || "none"}) does not match your cart (${expectedDept}). Please keep department matched to your selected subjects.`,
    };
  }
  if (Number(formSemester) !== expectedSem) {
    return {
      ok: false,
      message: `Selected semester (${formSemester || "none"}) does not match your cart (Semester ${expectedSem}). Please keep semester matched to your selected subjects.`,
    };
  }

  return { ok: true, department: expectedDept, semester: expectedSem };
}
