import type { CourseCategory, SemesterNumber, Subject } from "@/types/academic";

function makeCseCsEarlySubject(
  semester: SemesterNumber,
  paperCode: string,
  paperName: string,
  courseCategory: CourseCategory,
  sessionLabel: string,
  extraNote?: string
): Subject {
  const slugCode = paperCode.toLowerCase().replace(/\s+/g, "");
  return {
    id: `cse-cs-sem${semester}-${slugCode}`,
    domainId: "cse-cs",
    department: "CSE-CS",
    semester,
    paperCode,
    paperName,
    paperType: "Theory",
    curriculumSession: sessionLabel,
    courseCategory,
    pdfStatus: "COMING_SOON",
    isPublished: false,
    allowOrderRequest: false,
    privateAssetNote: `Awaiting verified private Drive PDF (${sessionLabel}).`,
    description: `MAKAUT B.Tech CSE (Cyber Security) Semester ${semester} ${courseCategory} theory paper — ${paperName}. Curriculum source: ${sessionLabel}.`,
    addedAt: "2026-12-30",
    scopeNotes: [
      "Department: CSE-CS (Cyber Security)",
      `Semester: ${semester}${semester === 1 ? "st" : semester === 2 ? "nd" : semester === 3 ? "rd" : "th"} Semester`,
      `Course Type: Theory (${courseCategory})`,
      `Curriculum Session: ${sessionLabel}`,
      ...(extraNote ? [extraNote] : []),
      "PDF Status: Awaiting private Google Drive upload (Free/Unpaid Request open — ₹0 collected)",
    ],
  };
}

const FY_SESSION = "2022-23 (MAKAUT Common First Year AICTE)";
const SEM34_SESSION = "2022-23 (MAKAUT CSE-CS Code 317)";

/**
 * Official MAKAUT B.Tech CSE (Cyber Security / Code 317) Theory Subjects — Semesters 1 to 4
 * - Semesters 1 & 2 follow MAKAUT's shared AICTE First-Year engineering curriculum.
 * - Semesters 3 & 4 follow the official MAKAUT CSE-CS (317) syllabus structure (2022-23).
 * Lab/practical-only courses are excluded per SuggestionHub policy.
 */
export const CSE_CS_SEM1234_SUBJECTS: Subject[] = [
  // Semester 1 (3 Theory — Common First Year)
  makeCseCsEarlySubject(1, "BS-M101", "Mathematics-IA", "Core", FY_SESSION),
  makeCseCsEarlySubject(1, "BS-PH101", "Physics-I", "Core", FY_SESSION),
  makeCseCsEarlySubject(1, "ES-EE101", "Basic Electrical Engineering", "Core", FY_SESSION),

  // Semester 2 (4 Theory — Common First Year)
  makeCseCsEarlySubject(2, "BS-CH201", "Chemistry-I", "Core", FY_SESSION),
  makeCseCsEarlySubject(2, "BS-M201", "Mathematics-IIA", "Core", FY_SESSION),
  makeCseCsEarlySubject(2, "ES-CS201", "Programming for Problem Solving", "Core", FY_SESSION),
  makeCseCsEarlySubject(2, "HM-HU201", "English", "Humanities", FY_SESSION),

  // Semester 3 (5 Theory — CSE-CS 317)
  makeCseCsEarlySubject(3, "ESC301", "Analog and Digital Electronics", "Core", SEM34_SESSION),
  makeCseCsEarlySubject(3, "PCC-CS301", "Data Structure and Algorithms", "Core", SEM34_SESSION),
  makeCseCsEarlySubject(3, "PCC-CS302", "Computer Organization", "Core", SEM34_SESSION),
  makeCseCsEarlySubject(3, "BSC-CS301", "Discrete Mathematics", "Core", SEM34_SESSION),
  makeCseCsEarlySubject(3, "HSMC301", "Economics for Engineers (Humanities II)", "Humanities", SEM34_SESSION),

  // Semester 4 (6 Theory — CSE-CS 317)
  makeCseCsEarlySubject(4, "PCC-CSY401", "Probability and Statistics", "Core", SEM34_SESSION),
  makeCseCsEarlySubject(4, "PCC-ICB401", "Data Communication and Networks", "Core", SEM34_SESSION),
  makeCseCsEarlySubject(4, "PCC-CS403", "Formal Language and Automata Theory", "Core", SEM34_SESSION),
  makeCseCsEarlySubject(4, "PCC-CS404", "Design and Analysis of Algorithm", "Core", SEM34_SESSION),
  makeCseCsEarlySubject(4, "BSC401", "Biology", "Core", SEM34_SESSION),
  makeCseCsEarlySubject(4, "MC-401", "Environmental Science", "Mandatory", SEM34_SESSION),
];
