import type { CourseCategory, SemesterNumber, Subject } from "@/types/academic";

const SESSION_LABEL = "2022-23 (MAKAUT sem567822.pdf)";

function makeCseCsSubject(
  semester: SemesterNumber,
  paperCode: string,
  paperName: string,
  courseCategory: CourseCategory,
  addedAt: string,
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
    curriculumSession: SESSION_LABEL,
    courseCategory,
    pdfStatus: "COMING_SOON",
    isPublished: false,
    allowOrderRequest: false,
    excludeFromBundle: semester === 7,
    privateAssetNote: `Awaiting verified private Drive PDF (${SESSION_LABEL}).`,
    description: `MAKAUT B.Tech CSE (Cyber Security) Semester ${semester} ${courseCategory} theory paper — ${paperName}. Listed directly from the official MAKAUT 2022-23 syllabus (sem567822.pdf).`,
    addedAt,
    scopeNotes: [
      "Department: CSE-CS (Cyber Security)",
      `Semester: ${semester}th Semester`,
      `Course Type: Theory (${courseCategory})`,
      `Curriculum Session: ${SESSION_LABEL}`,
      ...(extraNote ? [extraNote] : []),
      "PDF Status: Coming Soon (will open for purchase once verified in private Drive)",
    ],
  };
}

/**
 * Official MAKAUT B.Tech CSE (Cyber Security / ICB) Theory Subjects — Semesters 5 to 8
 * Source: https://makautexam.net/aicte_details/Syllabus/CSECS/sem567822.pdf
 * Effective from Academic Session 2022-23.
 *
 * NOTE:
 * - Official Semesters 1–4 CSE-CS syllabus PDFs could not be downloaded in this environment;
 *   no subject codes from Regular CSE are blindly copied into CSE-CS Sem 1–4.
 * - The 4 existing owner-verified Semester 7 subjects (PECICB701A, PECICB702B, HSMC701,
 *   OECICB701A) live separately in `src/data/subjects.ts` and are NEVER overwritten.
 */
export const CSE_CS_SEM567822_SUBJECTS: Subject[] = [
  // Semester 5 (10 Theory)
  makeCseCsSubject(5, "PCCCCS501", "Cyber Security", "Core", "2026-12-30"),
  makeCseCsSubject(5, "PCCCS502", "Cyber Law & Crime", "Core", "2026-12-30"),
  makeCseCsSubject(5, "PCCCS503", "Operating System", "Core", "2026-12-30"),
  makeCseCsSubject(5, "PCCICB502", "Object Oriented Programming", "Core", "2026-12-30"),
  makeCseCsSubject(5, "HSMC501", "Industrial Management", "Humanities", "2026-12-30"),
  makeCseCsSubject(5, "PECICB501A", "Mobile Computing", "Professional Elective", "2026-12-30"),
  makeCseCsSubject(5, "PECICB501B", "Internet Technology", "Professional Elective", "2026-12-30"),
  makeCseCsSubject(5, "PECICB501C", "Smart Sensors and IoT", "Professional Elective", "2026-12-30"),
  makeCseCsSubject(5, "MC501A", "Constitution of India", "Mandatory", "2026-12-30"),
  makeCseCsSubject(5, "MC501B", "Essence of Indian Knowledge Tradition", "Mandatory", "2026-12-30"),

  // Semester 6 (11 Theory)
  makeCseCsSubject(6, "PCCCS601", "Cryptography and Network Security", "Core", "2026-12-30"),
  makeCseCsSubject(6, "PCCCS602", "Infrastructure Security", "Core", "2026-12-30"),
  makeCseCsSubject(6, "PCCCS603", "Database Management System", "Core", "2026-12-30"),
  makeCseCsSubject(6, "PECICB601A", "Cloud Computing", "Professional Elective", "2026-12-30"),
  makeCseCsSubject(6, "PECICB601B", "Software Engineering", "Professional Elective", "2026-12-30"),
  makeCseCsSubject(6, "PECICB601C", "Ethical Hacking", "Professional Elective", "2026-12-30"),
  makeCseCsSubject(6, "OECICB601A", "Human Resource Development", "Open Elective", "2026-12-30"),
  makeCseCsSubject(
    6,
    "OECICB601B",
    "Organizational Behaviour",
    "Open Elective",
    "2026-12-30",
    "Code verified from CO table (OECICB601B.CO1) on p.32 of sem567822.pdf (header contains typo OECICB601D)."
  ),
  makeCseCsSubject(6, "OECICB601C", "Design Thinking", "Open Elective", "2026-12-30"),
  makeCseCsSubject(6, "OECICB601D", "Economic Policies of India", "Open Elective", "2026-12-30"),
  makeCseCsSubject(6, "PROJCS601", "Research Methodology", "Core", "2026-12-30"),

  // Semester 7 — additional elective choices listed in sem567822.pdf (separate from owner-verified 4)
  makeCseCsSubject(7, "PECICB701B", "Information Theory and Coding", "Professional Elective", "2026-12-30"),
  makeCseCsSubject(7, "PECICB701C", "Blockchain Technology", "Professional Elective", "2026-12-30"),
  makeCseCsSubject(7, "PECICB702A", "Artificial Intelligence & Machine Learning", "Professional Elective", "2026-12-30"),
  makeCseCsSubject(7, "PECICB702C", "Mobile Applications and Services", "Professional Elective", "2026-12-30"),
  makeCseCsSubject(7, "OECICB701B", "Bio Informatics", "Open Elective", "2026-12-30"),
  makeCseCsSubject(7, "OECICB701C", "Business Analytics", "Open Elective", "2026-12-30"),

  // Semester 8 (8 Theory)
  makeCseCsSubject(8, "PECICB801A", "Information Security Management System", "Professional Elective", "2026-12-30"),
  makeCseCsSubject(8, "PECICB801B", "Distributed System", "Professional Elective", "2026-12-30"),
  makeCseCsSubject(8, "OECICB801A", "Security Operations Management", "Open Elective", "2026-12-30"),
  makeCseCsSubject(8, "OECICB801B", "E-Commerce and Digital Payment System", "Open Elective", "2026-12-30"),
  makeCseCsSubject(8, "OECICB801C", "Operations Research", "Open Elective", "2026-12-30"),
  makeCseCsSubject(8, "OECICB802A", "Management Information System", "Open Elective", "2026-12-30"),
  makeCseCsSubject(8, "OECICB802B", "Multimedia Technology", "Open Elective", "2026-12-30"),
  makeCseCsSubject(8, "OECICB802C", "Introduction to Arts and Aesthetics", "Open Elective", "2026-12-30"),
];
