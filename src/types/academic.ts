export type DomainId = "cse" | "cse-ai" | "cse-cs";

export type DepartmentLabel = "CSE" | "CSE-AI" | "CSE-CS";

export type SemesterNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type PaperType = "Theory" | "SS";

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
  /**
   * Owner publication switch.
   * STRICT RULE: Set to true ONLY when the real suggestion PDF exists
   * in private owner delivery storage and is ready for manual delivery.
   */
  isPublished: boolean;
  /** Internal reference only — NEVER a public URL to paid PDFs. */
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
