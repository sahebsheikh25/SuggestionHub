import { PRICING } from "@/config/site";
import type { Subject } from "@/types/academic";
import type { IndividualProduct } from "@/types/product";
import { INITIAL_SUBJECTS } from "./subjects";

export function buildIndividualProducts(
  subjects: Subject[] = INITIAL_SUBJECTS
): IndividualProduct[] {
  return subjects.map((subject) => ({
    id: `ind-${subject.id}`,
    slug: `${subject.domainId}-sem-${subject.semester}-${subject.paperCode.toLowerCase()}`,
    type: "individual",
    subjectId: subject.id,
    title: `${subject.paperName} Suggestion`,
    domainId: subject.domainId,
    department: subject.department,
    semester: subject.semester,
    paperCode: subject.paperCode,
    paperName: subject.paperName,
    paperType: subject.paperType,
    price: PRICING.INDIVIDUAL_SUBJECT_PRICE,
    currency: "INR",
    isAvailable: subject.isPublished,
    // Listed catalog subjects accept manual order requests while PDFs remain pending.
    isOrderable: true,
    availabilityLabel: subject.isPublished
      ? "Suggestions Available"
      : "PDF Pending • Order Request",
    description: subject.description,
    scopeNotes: subject.scopeNotes,
    addedAt: subject.addedAt,
  }));
}

export const INDIVIDUAL_PRODUCTS: IndividualProduct[] = buildIndividualProducts(INITIAL_SUBJECTS);

export function getIndividualProductBySlug(slug: string): IndividualProduct | undefined {
  return INDIVIDUAL_PRODUCTS.find((product) => product.slug === slug);
}

export function getIndividualProductById(id: string): IndividualProduct | undefined {
  return INDIVIDUAL_PRODUCTS.find((product) => product.id === id);
}
