import type { DepartmentLabel, DomainId, PaperType, SemesterNumber } from "./academic";

export interface SampleQuestion {
  code: string;
  marks: string;
  question: string;
  answer: string;
  bullets: string[];
  example: string;
  keyTerms: string[];
}

export interface SampleUnit {
  unitNumber: number;
  title: string;
  topicTag: string;
  definitionTerm: string;
  definition: string;
  questions: SampleQuestion[];
  /** Simple concept-flow nodes rendered as a clean visual diagram */
  diagramTitle: string;
  diagramSteps: string[];
}

export interface SubjectSampleCopy {
  /** Exact match to Subject.id (domain + semester + paper code) */
  subjectId: string;
  domainId: DomainId;
  department: DepartmentLabel;
  semester: SemesterNumber;
  paperCode: string;
  paperName: string;
  paperType: PaperType;
  /** Subject-specific visual identity */
  primaryHex: string;
  secondaryHex: string;
  subtitle: string;
  units: [SampleUnit, SampleUnit];
  quickRevision: string[];
}
