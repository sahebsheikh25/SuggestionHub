import type { Subject } from "@/types/academic";
import { CSE_ALLSEM23_SUBJECTS } from "./curriculum/cse-allsem23";
import { CSE_CS_SEM1234_SUBJECTS } from "./curriculum/cse-cs-sem1234";
import { CSE_CS_SEM567822_SUBJECTS } from "./curriculum/cse-cs-sem567822";

/**
 * INITIAL SUBJECT CATALOG
 * ------------------------------------------------------------
 * Strict rules enforced:
 * 1. Exact paper codes, paper names, paper types, and sequence preserved.
 * 2. Regular CSE, CSE-CS, and CSE-AI are strictly separate.
 * 3. HSMC701 appears independently in Regular CSE Sem 7, CSE-CS Sem 7, and CSE-AI Sem 7
 *    (never duplicated inside the same domain + semester).
 * 4. Do NOT assume these are complete official MAKAUT curricula.
 * 5. `isPublished` MUST remain `false` until the actual owner-supplied PDF
 *    exists in private delivery storage and is ready for manual delivery.
 */

export const INITIAL_SUBJECTS: Subject[] = [
  // ==========================================================
  // A. CSE (Regular Computer Science) — 7th Semester (4 subjects)
  // ==========================================================
  {
    id: "cse-sem7-pec-cs701b",
    domainId: "cse",
    department: "CSE",
    semester: 7,
    paperCode: "PEC-CS701B",
    paperName: "Cloud Computing",
    paperType: "Theory",
    curriculumSession: "Verified Owner Catalog",
    pdfStatus: "COMING_SOON",
    isPublished: false,
    allowOrderRequest: true,
    privateAssetNote: "Awaiting live Drive verification (never expose private Drive URLs in public/).",
    description:
      "MAKAUT B.Tech CSE (Regular Computer Science) Semester 7 Theory paper — Cloud Computing. Suggestion PDF will be published once supplied and verified by SN Security.",
    addedAt: "2026-12-01",
    scopeNotes: [
      "Department: CSE (Regular Computer Science)",
      "Semester: 7th Semester",
      "Paper Type: Theory",
      "Delivery: Manual PDF delivery via Email or WhatsApp after payment verification",
    ],
  },
  {
    id: "cse-sem7-pec-cs702e",
    domainId: "cse",
    department: "CSE",
    semester: 7,
    paperCode: "PEC-CS702E",
    paperName: "Cyber Security",
    paperType: "Theory",
    curriculumSession: "Verified Owner Catalog",
    pdfStatus: "COMING_SOON",
    isPublished: false,
    allowOrderRequest: true,
    privateAssetNote: "Awaiting live Drive verification (never expose private Drive URLs in public/).",
    description:
      "MAKAUT B.Tech CSE (Regular Computer Science) Semester 7 Theory paper — Cyber Security. Suggestion PDF will be published once supplied and verified by SN Security.",
    addedAt: "2026-12-02",
    scopeNotes: [
      "Department: CSE (Regular Computer Science)",
      "Semester: 7th Semester",
      "Paper Type: Theory",
      "Delivery: Manual PDF delivery via Email or WhatsApp after payment verification",
    ],
  },
  {
    id: "cse-sem7-oeccs701b",
    domainId: "cse",
    department: "CSE",
    semester: 7,
    paperCode: "OECCS701B",
    paperName: "Multimedia Systems",
    paperType: "Theory",
    curriculumSession: "Verified Owner Catalog",
    pdfStatus: "COMING_SOON",
    isPublished: false,
    allowOrderRequest: true,
    privateAssetNote: "Awaiting live Drive verification (never expose private Drive URLs in public/).",
    description:
      "MAKAUT B.Tech CSE (Regular Computer Science) Semester 7 Theory paper — Multimedia Systems. Suggestion PDF will be published once supplied and verified by SN Security.",
    addedAt: "2026-12-03",
    scopeNotes: [
      "Department: CSE (Regular Computer Science)",
      "Semester: 7th Semester",
      "Paper Type: Theory",
      "Delivery: Manual PDF delivery via Email or WhatsApp after payment verification",
    ],
  },
  {
    id: "cse-sem7-hsmc701",
    domainId: "cse",
    department: "CSE",
    semester: 7,
    paperCode: "HSMC701",
    paperName: "Project Management and Entrepreneurship",
    paperType: "Theory",
    curriculumSession: "Verified Owner Catalog",
    pdfStatus: "COMING_SOON",
    isPublished: false,
    allowOrderRequest: true,
    privateAssetNote: "Awaiting live Drive verification (never expose private Drive URLs in public/).",
    description:
      "MAKAUT B.Tech CSE (Regular Computer Science) Semester 7 Theory paper — Project Management and Entrepreneurship. Suggestion PDF will be published once supplied and verified by SN Security.",
    addedAt: "2026-12-04",
    scopeNotes: [
      "Department: CSE (Regular Computer Science)",
      "Semester: 7th Semester",
      "Paper Type: Theory",
      "Independent listing from CSE-AI HSMC701",
    ],
  },

  // ==========================================================
  // B. CSE-CS — 7th Semester (4 subjects)
  // ==========================================================
  {
    id: "cse-cs-sem7-pecicb701a",
    domainId: "cse-cs",
    department: "CSE-CS",
    semester: 7,
    paperCode: "PECICB701A",
    paperName: "Digital Forensics",
    paperType: "Theory",
    curriculumSession: "Verified Owner Catalog",
    pdfStatus: "COMING_SOON",
    isPublished: false,
    allowOrderRequest: true,
    privateAssetNote: "Awaiting live Drive verification (never expose private Drive URLs in public/).",
    description:
      "MAKAUT B.Tech CSE-CS Semester 7 Theory paper — Digital Forensics. Suggestion PDF will be published once supplied and verified by SN Security.",
    addedAt: "2026-12-05",
    scopeNotes: [
      "Department: CSE-CS (Cyber Security)",
      "Semester: 7th Semester",
      "Paper Type: Theory",
      "Delivery: Manual PDF delivery via Email or WhatsApp after payment verification",
    ],
  },
  {
    id: "cse-cs-sem7-pecicb702b",
    domainId: "cse-cs",
    department: "CSE-CS",
    semester: 7,
    paperCode: "PECICB702B",
    paperName: "Malware Analysis",
    paperType: "Theory",
    curriculumSession: "Verified Owner Catalog",
    pdfStatus: "COMING_SOON",
    isPublished: false,
    allowOrderRequest: true,
    privateAssetNote: "Awaiting live Drive verification (never expose private Drive URLs in public/).",
    description:
      "MAKAUT B.Tech CSE-CS Semester 7 Theory paper — Malware Analysis. Suggestion PDF will be published once supplied and verified by SN Security.",
    addedAt: "2026-12-06",
    scopeNotes: [
      "Department: CSE-CS (Cyber Security)",
      "Semester: 7th Semester",
      "Paper Type: Theory",
      "Delivery: Manual PDF delivery via Email or WhatsApp after payment verification",
    ],
  },
  {
    id: "cse-cs-sem7-hsmc701",
    domainId: "cse-cs",
    department: "CSE-CS",
    semester: 7,
    paperCode: "HSMC701",
    paperName: "Project Management and Entrepreneurship",
    paperType: "Theory",
    curriculumSession: "Verified Owner Catalog",
    pdfStatus: "COMING_SOON",
    isPublished: false,
    allowOrderRequest: true,
    privateAssetNote: "Awaiting live Drive verification (never expose private Drive URLs in public/).",
    description:
      "MAKAUT B.Tech CSE-CS Semester 7 Theory paper — Project Management and Entrepreneurship (PM&E). Suggestion PDF will be published once supplied and verified by SN Security.",
    addedAt: "2026-12-07",
    scopeNotes: [
      "Department: CSE-CS (Cyber Security)",
      "Semester: 7th Semester",
      "Paper Type: Theory",
      "Independent listing from Regular CSE and CSE-AI HSMC701",
    ],
  },
  {
    id: "cse-cs-sem7-oecicb701a",
    domainId: "cse-cs",
    department: "CSE-CS",
    semester: 7,
    paperCode: "OECICB701A",
    paperName: "Soft Skill and Interpersonal Communication",
    paperType: "Theory",
    curriculumSession: "Verified Owner Catalog",
    pdfStatus: "COMING_SOON",
    isPublished: false,
    allowOrderRequest: true,
    privateAssetNote: "Awaiting live Drive verification (never expose private Drive URLs in public/).",
    description:
      "MAKAUT B.Tech CSE-CS Semester 7 Theory paper — Soft Skill and Interpersonal Communication. Suggestion PDF will be published once supplied and verified by SN Security.",
    addedAt: "2026-12-08",
    scopeNotes: [
      "Department: CSE-CS (Cyber Security)",
      "Semester: 7th Semester",
      "Paper Type: Theory",
      "Delivery: Manual PDF delivery via Email or WhatsApp after payment verification",
    ],
  },

  // ==========================================================
  // B. CSE-AI — 7th Semester (4 subjects)
  // ==========================================================
  {
    id: "cse-ai-sem7-pec-ai701b",
    domainId: "cse-ai",
    department: "CSE-AI",
    semester: 7,
    paperCode: "PEC-AI701B",
    paperName: "Computer Vision",
    paperType: "Theory",
    curriculumSession: "Verified Owner Catalog",
    pdfStatus: "COMING_SOON",
    isPublished: false,
    allowOrderRequest: true,
    privateAssetNote: "Awaiting live Drive verification (never expose private Drive URLs in public/).",
    description:
      "MAKAUT B.Tech CSE-AI Semester 7 Theory paper — Computer Vision. Suggestion PDF will be published once supplied and verified by SN Security.",
    addedAt: "2026-12-09",
    scopeNotes: [
      "Department: CSE-AI (Artificial Intelligence)",
      "Semester: 7th Semester",
      "Paper Type: Theory",
      "Delivery: Manual PDF delivery via Email or WhatsApp after payment verification",
    ],
  },
  {
    id: "cse-ai-sem7-pec-ai702a",
    domainId: "cse-ai",
    department: "CSE-AI",
    semester: 7,
    paperCode: "PEC-AI702A",
    paperName: "Robotics",
    paperType: "Theory",
    curriculumSession: "Verified Owner Catalog",
    pdfStatus: "COMING_SOON",
    isPublished: false,
    allowOrderRequest: true,
    privateAssetNote: "Awaiting live Drive verification (never expose private Drive URLs in public/).",
    description:
      "MAKAUT B.Tech CSE-AI Semester 7 Theory paper — Robotics. Suggestion PDF will be published once supplied and verified by SN Security.",
    addedAt: "2026-12-10",
    scopeNotes: [
      "Department: CSE-AI (Artificial Intelligence)",
      "Semester: 7th Semester",
      "Paper Type: Theory",
      "Delivery: Manual PDF delivery via Email or WhatsApp after payment verification",
    ],
  },
  {
    id: "cse-ai-sem7-oec-ai701c",
    domainId: "cse-ai",
    department: "CSE-AI",
    semester: 7,
    paperCode: "OEC-AI701C",
    paperName: "E-commerce and ERP",
    paperType: "Theory",
    curriculumSession: "Verified Owner Catalog",
    pdfStatus: "COMING_SOON",
    isPublished: false,
    allowOrderRequest: true,
    privateAssetNote: "Awaiting live Drive verification (never expose private Drive URLs in public/).",
    description:
      "MAKAUT B.Tech CSE-AI Semester 7 Theory paper — E-commerce and ERP. Suggestion PDF will be published once supplied and verified by SN Security.",
    addedAt: "2026-12-11",
    scopeNotes: [
      "Department: CSE-AI (Artificial Intelligence)",
      "Semester: 7th Semester",
      "Paper Type: Theory",
      "Delivery: Manual PDF delivery via Email or WhatsApp after payment verification",
    ],
  },
  {
    id: "cse-ai-sem7-hsmc701",
    domainId: "cse-ai",
    department: "CSE-AI",
    semester: 7,
    paperCode: "HSMC701",
    paperName: "Project Management and Entrepreneurship",
    paperType: "Theory",
    curriculumSession: "Verified Owner Catalog",
    pdfStatus: "COMING_SOON",
    isPublished: false,
    allowOrderRequest: true,
    privateAssetNote: "Awaiting live Drive verification (never expose private Drive URLs in public/).",
    description:
      "MAKAUT B.Tech CSE-AI Semester 7 Theory paper — Project Management and Entrepreneurship. Suggestion PDF will be published once supplied and verified by SN Security.",
    addedAt: "2026-12-12",
    scopeNotes: [
      "Department: CSE-AI (Artificial Intelligence)",
      "Semester: 7th Semester",
      "Paper Type: Theory",
      "Independent listing from Regular CSE HSMC701",
    ],
  },
  ...CSE_ALLSEM23_SUBJECTS,
  ...CSE_CS_SEM1234_SUBJECTS,
  ...CSE_CS_SEM567822_SUBJECTS,
];

export function getSubjectsByDomainAndSemester(
  domainId: string,
  semester: number,
  subjects: Subject[] = INITIAL_SUBJECTS
): Subject[] {
  return subjects.filter(
    (subject) => subject.domainId === domainId && subject.semester === semester
  );
}

export function getSubjectsByDomain(
  domainId: string,
  subjects: Subject[] = INITIAL_SUBJECTS
): Subject[] {
  return subjects.filter((subject) => subject.domainId === domainId);
}

export function getSubjectsBySemester(
  semester: number,
  subjects: Subject[] = INITIAL_SUBJECTS
): Subject[] {
  return subjects.filter((subject) => subject.semester === semester);
}
