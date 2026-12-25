import type { DepartmentLabel, DomainId, SemesterNumber } from "./academic";

export type ExaminationType = "Theory" | "Practical" | "Sessional" | "Viva" | "Project";

export type VerificationStatus = "verified" | "unverified" | "ambiguous";

export type RoutinePublicationStatus =
  | "Awaiting Official Routine PDF"
  | "Provisional — Partial Routines"
  | "MAKAUT Examination Routine Available"
  | "Draft — Unverified"
  | "Published — Verified";

export interface AcademicRoutineMetadata {
  academicSession: string;
  routineVersion: string;
  publicationStatus: RoutinePublicationStatus;
  sourceDocument: string;
  lastReviewedAt: string | null;
  availableSessions: string[];
  notes: string;
}

export interface CalendarExamEntry {
  id: string;
  academicSession: string;
  routineVersion: string;
  domainId: DomainId;
  department: DepartmentLabel;
  /** Optional MAKAUT UG code (e.g. "001" for Regular CSE, "317" for CSE-CS) */
  ugCode?: string;
  semester: SemesterNumber;
  subjectName: string;
  /** Exact paper code when supplied; null when not supplied (never fabricated). */
  paperCode: string | null;
  /** ISO date string: YYYY-MM-DD */
  examDate: string;
  /** 24-hour time string: HH:MM (IST) */
  startTime: string;
  /** 24-hour time string: HH:MM (IST) */
  endTime: string;
  examinationType: ExaminationType;
  sourceDocument: string;
  verificationStatus: VerificationStatus;
  /** Optional owner note explaining any ambiguity or room/shift info */
  ambiguityNote?: string;
}

export interface ExamConflict {
  examIdA: string;
  examIdB: string;
  date: string;
  reason: string;
}

export interface StudyChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface ExamStudyProgress {
  completed: boolean;
  notes: string;
  checklist: StudyChecklistItem[];
  updatedAt: string;
}

export type ReminderDayOption = 7 | 3 | 1;

export interface CalendarPreferences {
  reminderDays: ReminderDayOption[];
  selectedDomain: DomainId | "all";
  selectedSemester: SemesterNumber | "all";
  progressByExamId: Record<string, ExamStudyProgress>;
}

export interface CalendarDashboardStats {
  totalScheduled: number;
  upcomingCount: number;
  completedCount: number;
  nextExam: CalendarExamEntry | null;
  daysRemaining: number | null;
}

export interface CountdownBreakdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}
