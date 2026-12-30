import type { CourseCategory, SemesterNumber, Subject } from "@/types/academic";

const SESSION_LABEL = "2023-24 (MAKAUT AllSem23.pdf)";

function makeCseSubject(
  semester: SemesterNumber,
  paperCode: string,
  paperName: string,
  courseCategory: CourseCategory,
  addedAt: string,
  extraNote?: string
): Subject {
  const slugCode = paperCode.toLowerCase().replace(/\s+/g, "");
  return {
    id: `cse-sem${semester}-${slugCode}`,
    domainId: "cse",
    department: "CSE",
    semester,
    paperCode,
    paperName,
    paperType: "Theory",
    curriculumSession: SESSION_LABEL,
    courseCategory,
    pdfStatus: "COMING_SOON",
    isPublished: false,
    allowOrderRequest: false,
    excludeFromBundle: semester === 7,
    privateAssetNote: `Awaiting verified private Drive PDF (${SESSION_LABEL}).`,
    description: `MAKAUT B.Tech CSE (Regular Computer Science) Semester ${semester} ${courseCategory} theory paper — ${paperName}. Listed directly from the official MAKAUT 2023-24 syllabus (AllSem23.pdf).`,
    addedAt,
    scopeNotes: [
      "Department: CSE (Regular Computer Science)",
      `Semester: ${semester}${semester === 1 ? "st" : semester === 2 ? "nd" : semester === 3 ? "rd" : "th"} Semester`,
      `Course Type: Theory (${courseCategory})`,
      `Curriculum Session: ${SESSION_LABEL}`,
      ...(extraNote ? [extraNote] : []),
      "PDF Status: Coming Soon (will open for purchase once verified in private Drive)",
    ],
  };
}

/**
 * Official MAKAUT B.Tech CSE (Regular) Theory Subjects — Semesters 1 to 8
 * Source: https://makautexam.net/aicte_details/Syllabus/CSE/AllSem23.pdf
 * Effective from Academic Session 2023-24.
 *
 * NOTE: The 4 existing owner-verified Semester 7 subjects (PEC-CS701B, PEC-CS702E,
 * OECCS701B, HSMC701) live separately in `src/data/subjects.ts` and are NEVER overwritten.
 */
export const CSE_ALLSEM23_SUBJECTS: Subject[] = [
  // Semester 1 (3 Theory)
  makeCseSubject(1, "BS-M101", "Mathematics-IA", "Core", "2026-12-30"),
  makeCseSubject(1, "BS-PH101", "Physics-I", "Core", "2026-12-30"),
  makeCseSubject(1, "ES-EE101", "Basic Electrical Engineering", "Core", "2026-12-30"),

  // Semester 2 (4 Theory)
  makeCseSubject(2, "BS-CH201", "Chemistry-I", "Core", "2026-12-30"),
  makeCseSubject(2, "BS-M201", "Mathematics-IIA", "Core", "2026-12-30"),
  makeCseSubject(2, "ES-CS201", "Programming for Problem Solving", "Core", "2026-12-30"),
  makeCseSubject(2, "HM-HU201", "English", "Humanities", "2026-12-30"),

  // Semester 3 (5 Theory)
  makeCseSubject(3, "ESC301", "Analog and Digital Electronics", "Core", "2026-12-30"),
  makeCseSubject(3, "PCC-CS301", "Data Structure & Algorithms", "Core", "2026-12-30"),
  makeCseSubject(3, "PCC-CS302", "Computer Organisation", "Core", "2026-12-30"),
  makeCseSubject(3, "BSC301", "Mathematics-III", "Core", "2026-12-30"),
  makeCseSubject(3, "HSMC301", "Economics for Engineers (Humanities-II)", "Humanities", "2026-12-30"),

  // Semester 4 (6 Theory)
  makeCseSubject(4, "PCC-CS401", "Discrete Mathematics", "Core", "2026-12-30"),
  makeCseSubject(4, "PCC-CS402", "Computer Architecture", "Core", "2026-12-30"),
  makeCseSubject(4, "PCC-CS403", "Formal Language & Automata Theory", "Core", "2026-12-30"),
  makeCseSubject(4, "PCC-CS404", "Design and Analysis of Algorithms", "Core", "2026-12-30"),
  makeCseSubject(4, "BSC401", "Biology", "Core", "2026-12-30"),
  makeCseSubject(4, "MC-401", "Environmental Sciences", "Mandatory", "2026-12-30"),

  // Semester 5 (7 Theory)
  makeCseSubject(5, "ESC501", "Software Engineering", "Core", "2026-12-30"),
  makeCseSubject(5, "PCC-CS501", "Compiler Design", "Core", "2026-12-30"),
  makeCseSubject(5, "PCC-CS502", "Operating Systems", "Core", "2026-12-30"),
  makeCseSubject(5, "PCC-CS503", "Object Oriented Programming", "Core", "2026-12-30"),
  makeCseSubject(5, "HSMC-501", "Introduction to Industrial Management", "Humanities", "2026-12-30"),
  makeCseSubject(5, "PEC-IT501B", "Artificial Intelligence", "Professional Elective", "2026-12-30"),
  makeCseSubject(5, "MC-CS501", "Constitution of India", "Mandatory", "2026-12-30"),

  // Semester 6 (7 Theory)
  makeCseSubject(6, "PCC-CS601", "Database Management Systems", "Core", "2026-12-30"),
  makeCseSubject(6, "PCC-CS602", "Computer Networks", "Core", "2026-12-30"),
  makeCseSubject(6, "PEC-IT601B", "Distributed Systems", "Professional Elective", "2026-12-30"),
  makeCseSubject(6, "PEC-IT601D", "Image Processing", "Professional Elective", "2026-12-30"),
  makeCseSubject(6, "PEC-IT602D", "Pattern Recognition", "Professional Elective", "2026-12-30"),
  makeCseSubject(6, "OEC-IT601A", "Numerical Methods", "Open Elective", "2026-12-30"),
  makeCseSubject(6, "PROJ-CS601", "Research Methodology", "Core", "2026-12-30"),

  // Semester 7 — additional elective choices listed in AllSem23.pdf (separate from owner-verified 4)
  makeCseSubject(7, "PEC-CS701E", "Machine Learning", "Professional Elective", "2026-12-30"),
  makeCseSubject(7, "PEC-CS702B", "Soft Computing", "Professional Elective", "2026-12-30"),
  makeCseSubject(7, "PEC-CS702C", "Adhoc-Sensor Network", "Professional Elective", "2026-12-30"),
  makeCseSubject(7, "OEC-CS701A", "Operation Research", "Open Elective", "2026-12-30"),
  makeCseSubject(
    7,
    "OEC-CS701B",
    "Multimedia Technology",
    "Open Elective",
    "2026-12-30",
    "Listed separately from OECCS701B (Multimedia Systems) in the existing owner-verified catalog."
  ),

  // Semester 8 (5 Theory)
  makeCseSubject(8, "PEC-CS801B", "Cryptography and Network Security", "Professional Elective", "2026-12-30"),
  makeCseSubject(8, "PEC-CS801E", "Internet of Things", "Professional Elective", "2026-12-30"),
  makeCseSubject(8, "OEC-CS801A", "Big Data Analytics", "Open Elective", "2026-12-30"),
  makeCseSubject(8, "OEC-CS801C", "Mobile Computing", "Open Elective", "2026-12-30"),
  makeCseSubject(8, "OEC-CS802A", "E-Commerce & ERP", "Open Elective", "2026-12-30"),
];
