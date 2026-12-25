import type { AcademicRoutineMetadata, CalendarExamEntry } from "@/types/calendar";

/**
 * MAINTAINABLE MAKAUT ACADEMIC ROUTINE DATA
 * ------------------------------------------------------------
 * ACCURACY RULE:
 * - Never invent examination dates, timings, paper codes, centres, or rooms.
 * - Regular CSE (UG 001) and CSE-CS (UG 317) remain strictly separate.
 * - CSE-AI official routine is NOT yet available — keep 0 entries for CSE-AI.
 * - Missing CSE-CS paper codes are kept as `null` (never fabricated).
 */

export const ACADEMIC_ROUTINE_META: AcademicRoutineMetadata = {
  academicSession: "2026-2027",
  routineVersion: "v1.0 — Regular CSE & CSE-CS",
  publicationStatus: "MAKAUT Examination Routine Available",
  sourceDocument:
    "MAKAUT January 2027 7th Semester Examination Routine — Regular CSE (UG Code 001) & CSE-CS (UG Code 317)",
  lastReviewedAt: "2026-12-25",
  availableSessions: ["2026-2027"],
  notes: "CSE-AI examination routine is awaited.",
};

export const EXAM_ROUTINE_ENTRIES: CalendarExamEntry[] = [
  // ==========================================================
  // 1. Regular CSE — UG Code 001 (7th Semester, Jan 2027)
  // ==========================================================
  {
    id: "2027-01-cse-sem7-hsmc701",
    academicSession: "2026-2027",
    routineVersion: "v1.0 — Regular CSE & CSE-CS",
    domainId: "cse",
    department: "CSE",
    ugCode: "001",
    semester: 7,
    subjectName: "Project Management and Entrepreneurship",
    paperCode: "HSMC701 (7559)",
    examDate: "2027-01-07",
    startTime: "14:00",
    endTime: "17:00",
    examinationType: "Theory",
    sourceDocument: "MAKAUT Provisional Routine — Regular CSE (UG Code 001)",
    verificationStatus: "verified",
  },
  {
    id: "2027-01-cse-sem7-pec-cs701b",
    academicSession: "2026-2027",
    routineVersion: "v1.0 — Regular CSE & CSE-CS",
    domainId: "cse",
    department: "CSE",
    ugCode: "001",
    semester: 7,
    subjectName: "Cloud Computing",
    paperCode: "PEC-CS701B (7553)",
    examDate: "2027-01-08",
    startTime: "14:00",
    endTime: "17:00",
    examinationType: "Theory",
    sourceDocument: "MAKAUT Provisional Routine — Regular CSE (UG Code 001)",
    verificationStatus: "verified",
  },
  {
    id: "2027-01-cse-sem7-pec-cs702e",
    academicSession: "2026-2027",
    routineVersion: "v1.0 — Regular CSE & CSE-CS",
    domainId: "cse",
    department: "CSE",
    ugCode: "001",
    semester: 7,
    subjectName: "Cyber Security",
    paperCode: "PEC-CS702E (7558)",
    examDate: "2027-01-09",
    startTime: "14:00",
    endTime: "17:00",
    examinationType: "Theory",
    sourceDocument: "MAKAUT Provisional Routine — Regular CSE (UG Code 001)",
    verificationStatus: "verified",
  },
  {
    id: "2027-01-cse-sem7-oeccs701b",
    academicSession: "2026-2027",
    routineVersion: "v1.0 — Regular CSE & CSE-CS",
    domainId: "cse",
    department: "CSE",
    ugCode: "001",
    semester: 7,
    subjectName: "Multimedia Systems",
    paperCode: "OECCS701B (7563)",
    examDate: "2027-01-11",
    startTime: "14:00",
    endTime: "17:00",
    examinationType: "Theory",
    sourceDocument: "MAKAUT Provisional Routine — Regular CSE (UG Code 001)",
    verificationStatus: "verified",
  },

  // ==========================================================
  // 2. CSE-CS — UG Code 317 (7th Semester, Jan 2027)
  // Missing paper codes are intentionally kept `null`.
  // ==========================================================
  {
    id: "2027-01-cse-cs-sem7-hsmc701",
    academicSession: "2026-2027",
    routineVersion: "v1.0 — Regular CSE & CSE-CS",
    domainId: "cse-cs",
    department: "CSE-CS",
    ugCode: "317",
    semester: 7,
    subjectName: "Project Management and Entrepreneurship",
    paperCode: "HSMC701",
    examDate: "2027-01-07",
    startTime: "14:00",
    endTime: "17:00",
    examinationType: "Theory",
    sourceDocument: "MAKAUT Provisional Routine — CSE-CS (UG Code 317)",
    verificationStatus: "verified",
  },
  {
    id: "2027-01-cse-cs-sem7-digital-forensics",
    academicSession: "2026-2027",
    routineVersion: "v1.0 — Regular CSE & CSE-CS",
    domainId: "cse-cs",
    department: "CSE-CS",
    ugCode: "317",
    semester: 7,
    subjectName: "Digital Forensics",
    paperCode: null,
    examDate: "2027-01-08",
    startTime: "14:00",
    endTime: "17:00",
    examinationType: "Theory",
    sourceDocument: "MAKAUT Provisional Routine — CSE-CS (UG Code 317)",
    verificationStatus: "verified",
    ambiguityNote: "Paper code was not supplied in the routine extract.",
  },
  {
    id: "2027-01-cse-cs-sem7-malware-analysis",
    academicSession: "2026-2027",
    routineVersion: "v1.0 — Regular CSE & CSE-CS",
    domainId: "cse-cs",
    department: "CSE-CS",
    ugCode: "317",
    semester: 7,
    subjectName: "Malware Analysis",
    paperCode: null,
    examDate: "2027-01-09",
    startTime: "14:00",
    endTime: "17:00",
    examinationType: "Theory",
    sourceDocument: "MAKAUT Provisional Routine — CSE-CS (UG Code 317)",
    verificationStatus: "verified",
    ambiguityNote: "Paper code was not supplied in the routine extract.",
  },
  {
    id: "2027-01-cse-cs-sem7-soft-skill",
    academicSession: "2026-2027",
    routineVersion: "v1.0 — Regular CSE & CSE-CS",
    domainId: "cse-cs",
    department: "CSE-CS",
    ugCode: "317",
    semester: 7,
    subjectName: "Soft Skill and Interpersonal Communication",
    paperCode: null,
    examDate: "2027-01-11",
    startTime: "14:00",
    endTime: "17:00",
    examinationType: "Theory",
    sourceDocument: "MAKAUT Provisional Routine — CSE-CS (UG Code 317)",
    verificationStatus: "verified",
    ambiguityNote: "Paper code was not supplied in the routine extract.",
  },
];
