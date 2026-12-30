import { PRICING } from "@/config/site";
import type { PdfAvailabilityStatus, Subject } from "@/types/academic";
import type { IndividualProduct } from "@/types/product";
import { INITIAL_SUBJECTS } from "./subjects";

export function resolvePdfStatus(subject: Subject): PdfAvailabilityStatus {
  if (subject.pdfStatus === "DISABLED") return "DISABLED";
  if (subject.pdfStatus === "AVAILABLE" || subject.isPublished) return "AVAILABLE";
  return "COMING_SOON";
}

export function buildIndividualProducts(
  subjects: Subject[] = INITIAL_SUBJECTS
): IndividualProduct[] {
  return subjects.map((subject) => {
    const pdfStatus = resolvePdfStatus(subject);
    const isAvailable = pdfStatus === "AVAILABLE" && subject.isPublished;
    // Exact Semester 7 ordering flow across every non-disabled subject:
    // students use the same /checkout, QR code, Google Forms, and confirmation flow.
    // Honest PDF status (`isAvailable: false` until verified) is always preserved.
    const isOrderable = pdfStatus !== "DISABLED";

    const availabilityLabel =
      pdfStatus === "DISABLED"
        ? "DISABLED"
        : isAvailable
          ? "PDF Available"
          : "Order Open";

    return {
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
      curriculumSession: subject.curriculumSession,
      courseCategory: subject.courseCategory,
      price: PRICING.INDIVIDUAL_SUBJECT_PRICE,
      currency: "INR",
      isAvailable,
      pdfStatus,
      isOrderable,
      availabilityLabel,
      description: subject.description,
      scopeNotes: subject.scopeNotes,
      addedAt: subject.addedAt,
    };
  });
}

export const INDIVIDUAL_PRODUCTS: IndividualProduct[] = buildIndividualProducts(INITIAL_SUBJECTS);

export function getIndividualProductBySlug(slug: string): IndividualProduct | undefined {
  return INDIVIDUAL_PRODUCTS.find((product) => product.slug === slug);
}

export function getIndividualProductById(id: string): IndividualProduct | undefined {
  return INDIVIDUAL_PRODUCTS.find((product) => product.id === id);
}
