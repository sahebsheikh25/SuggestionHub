export type DomainId = "cse" | "cse-ai" | "cse-cs";

export type DepartmentLabel = "CSE" | "CSE-AI" | "CSE-CS";

export type SemesterNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type PaperType = "Theory" | "SS";

export type PdfAvailabilityStatus = "AVAILABLE" | "COMING_SOON" | "DISABLED";

export type CourseCategory =
  | "Core"
  | "Mandatory"
  | "Professional Elective"
  | "Open Elective"
  | "Humanities";

export interface Domain {
  id: DomainId;
  code: DepartmentLabel;
  name: string;
  shortName: string;
  subtitle: string;
  description: string;
  focusAreas: string[];
  accentColor: "cyan" | "violet" | "blue";
  accentHex: string;
  secondaryHex: string;
}

export interface Subject {
  /** Unique internal identifier: `${domainId}-sem${semester}-${paperCode.toLowerCase()}` */
  id: string;
  domainId: DomainId;
  department: DepartmentLabel;
  semester: SemesterNumber;
  paperCode: string;
  paperName: string;
  paperType: PaperType;
  /** Official curriculum / admission session label (e.g. "2023-24 (AllSem23.pdf)"). */
  curriculumSession?: string;
  /** Theory course classification from official MAKAUT syllabus. */
  courseCategory?: CourseCategory;
  /**
   * Honest PDF availability status:
   * - AVAILABLE: Verified PDF exists and is accessible in private delivery storage.
   * - COMING_SOON: Subject exists in syllabus but PDF is not yet verified/uploaded.
   * - DISABLED: PDF is invalid, duplicate, inaccessible, or administratively disabled.
   */
  pdfStatus?: PdfAvailabilityStatus;
  /**
   * Owner publication switch.
   * STRICT RULE: Set to true ONLY when the real suggestion PDF exists
   * in private owner delivery storage and is verified for automated delivery.
   */
  isPublished: boolean;
  /**
   * Allows manual order-request checkout for listed owner-verified catalog items
   * even while final Drive verification is pending. Newly added syllabus-only
   * subjects stay false until their PDFs are verified.
   */
  allowOrderRequest?: boolean;
  /** Marks extra official syllabus electives kept separate from the 4-subject Sem 7 bundle. */
  excludeFromBundle?: boolean;
  /** Internal reference only — NEVER a public URL or private Drive File ID. */
  privateAssetNote: string;
  description: string;
  addedAt: string;
  /** Optional highlights — only verified scope statements, never fabricated stats. */
  scopeNotes: string[];
}

export interface SemesterOverview {
  semester: SemesterNumber;
  label: string;
  totalSubjects: number;
  publishedSubjects: number;
  availablePackages: number;
  totalPackagesDefined: number;
  domainsWithSubjects: DomainId[];
  status: "available" | "partial" | "coming-soon";
}
