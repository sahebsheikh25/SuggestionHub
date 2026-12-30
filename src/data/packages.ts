import { PRICING } from "@/config/site";
import type { DepartmentLabel, DomainId, SemesterNumber, Subject } from "@/types/academic";
import type { SemesterPackageProduct } from "@/types/product";
import { INITIAL_SUBJECTS } from "./subjects";

/**
 * Derive Complete Semester Packages authoritatively from subjects.
 *
 * Strict rules:
 * 1. Only created for domain+semester groups that have actual catalog subjects.
 * 2. Marked `isAvailable: true` ONLY if ALL subjects in that group are published.
 *    If even one subject PDF is missing, it shows "Complete Package Coming Soon".
 * 3. Package price is always ₹149 (includes FREE Micro Suggestion PDFs).
 * 4. Savings are calculated honestly against (subjectCount * ₹29).
 *    Never invent discounts; negative savings means buying individually is cheaper.
 */
export function buildSemesterPackages(
  subjects: Subject[] = INITIAL_SUBJECTS
): SemesterPackageProduct[] {
  const groups = new Map<string, Subject[]>();

  for (const subject of subjects) {
    // Keep exact 4-subject owner-verified Sem 7 bundles intact (exclude extra electives from bundle).
    if (subject.excludeFromBundle) continue;
    const key = `${subject.domainId}__${subject.semester}`;
    const existing = groups.get(key) ?? [];
    existing.push(subject);
    groups.set(key, existing);
  }

  const packages: SemesterPackageProduct[] = [];

  for (const [key, groupSubjects] of groups.entries()) {
    if (groupSubjects.length === 0) continue;
    const [domainIdRaw, semRaw] = key.split("__");
    const domainId = domainIdRaw as DomainId;
    const semester = Number(semRaw) as SemesterNumber;
    const department = groupSubjects[0].department as DepartmentLabel;

    const publishedSubjectsCount = groupSubjects.filter((s) => s.isPublished).length;
    const totalSubjects = groupSubjects.length;
    const missingSubjectsCount = totalSubjects - publishedSubjectsCount;
    const allPublished = totalSubjects > 0 && missingSubjectsCount === 0;

    const individualTotalValue = totalSubjects * PRICING.INDIVIDUAL_SUBJECT_PRICE;
    const savingsAmount = individualTotalValue - PRICING.COMPLETE_PACKAGE_PRICE;
    const savingsPercent =
      savingsAmount > 0 ? Math.round((savingsAmount / individualTotalValue) * 100) : 0;

    const latestAddedAt = groupSubjects
      .map((s) => s.addedAt)
      .sort()
      .at(-1) ?? "2026-12-01";

    packages.push({
      id: `pkg-${domainId}-sem${semester}`,
      slug: `${domainId}-sem-${semester}-complete-package`,
      type: "package",
      title: `${department} — ${semester}${semester === 1 ? "st" : semester === 2 ? "nd" : semester === 3 ? "rd" : "th"} Semester Complete Package`,
      domainId,
      department,
      semester,
      price: PRICING.COMPLETE_PACKAGE_PRICE,
      currency: "INR",
      isAvailable: allPublished,
      // Exact Semester 7 ordering flow across all branch-semester packages.
      isOrderable: totalSubjects > 0,
      availabilityLabel: allPublished
        ? "PDF Available"
        : "Order Open",
      description: allPublished
        ? `Includes all ${totalSubjects} published MAKAUT ${department} Semester ${semester} Complete Subject Suggestion PDFs plus their FREE Micro Suggestion PDFs, delivered after payment verification.`
        : `Covers ${totalSubjects} listed MAKAUT ${department} Semester ${semester} theory subjects (${publishedSubjectsCount}/${totalSubjects} PDFs verified). Same checkout and manual verification workflow as Semester 7.`,
      addedAt: latestAddedAt,
      includedSubjects: groupSubjects.map((s) => ({
        subjectId: s.id,
        paperCode: s.paperCode,
        paperName: s.paperName,
        paperType: s.paperType,
        isPublished: s.isPublished,
        individualPrice: PRICING.INDIVIDUAL_SUBJECT_PRICE,
      })),
      totalSubjects,
      publishedSubjectsCount,
      missingSubjectsCount,
      individualTotalValue,
      savingsAmount,
      savingsPercent,
    });
  }

  return packages.sort((a, b) => {
    if (a.department !== b.department) return a.department.localeCompare(b.department);
    return a.semester - b.semester;
  });
}

export const SEMESTER_PACKAGES: SemesterPackageProduct[] = buildSemesterPackages(INITIAL_SUBJECTS);

export function getPackageBySlug(slug: string): SemesterPackageProduct | undefined {
  return SEMESTER_PACKAGES.find((pkg) => pkg.slug === slug);
}

export function getPackageById(id: string): SemesterPackageProduct | undefined {
  return SEMESTER_PACKAGES.find((pkg) => pkg.id === id);
}

export function getPackageForDomainSemester(
  domainId: string,
  semester: number
): SemesterPackageProduct | undefined {
  return SEMESTER_PACKAGES.find(
    (pkg) => pkg.domainId === domainId && pkg.semester === semester
  );
}
