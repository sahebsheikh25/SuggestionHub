import { PRICING } from "@/config/site";
import type { Subject } from "@/types/academic";
import type { MicroSuggestionProduct } from "@/types/product";
import { INITIAL_SUBJECTS } from "./subjects";
import { getSampleBySubjectId } from "./samples";

export function buildMicroSuggestionProducts(
  subjects: Subject[] = INITIAL_SUBJECTS
): MicroSuggestionProduct[] {
  // Only expose Micro Suggestion sample entries for subjects that actually have sample PDFs on disk.
  return subjects
    .filter((subject) => Boolean(getSampleBySubjectId(subject.id)))
    .map((subject) => {
    const baseSlug = `${subject.domainId}-sem-${subject.semester}-${subject.paperCode.toLowerCase()}`;
    return {
      id: `micro-${subject.id}`,
      slug: `${baseSlug}-micro-suggestion`,
      type: "micro_suggestion",
      subjectId: subject.id,
      title: `${subject.paperName} — Micro Suggestion`,
      domainId: subject.domainId,
      department: subject.department,
      semester: subject.semester,
      paperCode: subject.paperCode,
      paperName: subject.paperName,
      paperType: subject.paperType,
      price: PRICING.MICRO_SUGGESTION_PRICE,
      currency: "INR",
      // Separate final paid PDF is pending owner upload to private Google Drive.
      // Included FREE automatically with every ₹29 Complete Subject Suggestion and ₹149 Bundle.
      isAvailable: false,
      isOrderable: false,
      availabilityLabel: "PDF Pending • Order Request",
      description: `FREE condensed 4–5 page academic Micro Suggestion included automatically with ${subject.paperName} (${subject.paperCode}) Complete Subject Suggestion (₹29) and Semester Bundle (₹149).`,
      scopeNotes: [
        "FREE with every ₹29 Complete Subject Suggestion purchase (not sold separately).",
        "Also included automatically for every subject inside the ₹149 Complete Semester Bundle.",
        "Intelligently summarized 4–5 page condensed revision notes with readable typography.",
        "Delivered as a separate PDF attachment alongside the Complete Suggestion PDF after UPI verification.",
      ],
      samplePdfUrl: `/samples/micro-suggestion/${baseSlug}.pdf`,
      addedAt: subject.addedAt,
    };
  });
}

export const MICRO_SUGGESTION_PRODUCTS: MicroSuggestionProduct[] =
  buildMicroSuggestionProducts(INITIAL_SUBJECTS);

export function getMicroSuggestionBySubjectId(
  subjectId: string
): MicroSuggestionProduct | undefined {
  return MICRO_SUGGESTION_PRODUCTS.find((product) => product.subjectId === subjectId);
}

export function getMicroSuggestionById(id: string): MicroSuggestionProduct | undefined {
  return MICRO_SUGGESTION_PRODUCTS.find((product) => product.id === id);
}
