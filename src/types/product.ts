import type {
  CourseCategory,
  DepartmentLabel,
  DomainId,
  PaperType,
  PdfAvailabilityStatus,
  SemesterNumber,
} from "./academic";

export type ProductType = "individual" | "micro_suggestion" | "package";

export interface BaseProduct {
  id: string;
  slug: string;
  type: ProductType;
  title: string;
  domainId: DomainId;
  department: DepartmentLabel;
  semester: SemesterNumber;
  price: number;
  currency: "INR";
  /** True only when the real suggestion PDF has been verified & published by the owner. */
  isAvailable: boolean;
  /** Explicit honest PDF availability state. */
  pdfStatus?: PdfAvailabilityStatus;
  /** True when the customer can add the listed item to cart and submit an order request. */
  isOrderable: boolean;
  availabilityLabel:
    | "Suggestions Available"
    | "PDF Available"
    | "Order Open"
    | "PDF Pending • Order Request"
    | "Coming Soon"
    | "DISABLED"
    | "Complete Package Coming Soon";
  description: string;
  addedAt: string;
}

export interface IndividualProduct extends BaseProduct {
  type: "individual";
  subjectId: string;
  paperCode: string;
  paperName: string;
  paperType: PaperType;
  curriculumSession?: string;
  courseCategory?: CourseCategory;
  scopeNotes: string[];
}

export interface PackageIncludedSubject {
  subjectId: string;
  paperCode: string;
  paperName: string;
  paperType: PaperType;
  isPublished: boolean;
  individualPrice: number;
}

export interface SemesterPackageProduct extends BaseProduct {
  type: "package";
  includedSubjects: PackageIncludedSubject[];
  totalSubjects: number;
  publishedSubjectsCount: number;
  missingSubjectsCount: number;
  /** Sum of individual prices (subjectCount * ₹29) */
  individualTotalValue: number;
  /** individualTotalValue - packagePrice. Negative means buying individually is cheaper. */
  savingsAmount: number;
  /** Percentage saved if savingsAmount > 0, else 0 */
  savingsPercent: number;
}

export interface MicroSuggestionProduct extends BaseProduct {
  type: "micro_suggestion";
  subjectId: string;
  paperCode: string;
  paperName: string;
  paperType: PaperType;
  scopeNotes: string[];
  samplePdfUrl: string;
}

export type CatalogProduct =
  | IndividualProduct
  | MicroSuggestionProduct
  | SemesterPackageProduct;
