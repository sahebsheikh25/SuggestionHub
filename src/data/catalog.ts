import { SEMESTERS } from "@/config/site";
import type { DomainId, SemesterNumber, SemesterOverview } from "@/types/academic";
import type { CatalogProduct } from "@/types/product";
import { DOMAINS } from "./domains";
import { SEMESTER_PACKAGES } from "./packages";
import { INDIVIDUAL_PRODUCTS } from "./products";
import { INITIAL_SUBJECTS } from "./subjects";

/**
 * Purchasable catalog products.
 * Micro Suggestion PDFs are NOT sold separately — they are included FREE automatically
 * with every ₹29 Complete Subject Suggestion and every ₹149 Complete Semester Package.
 */
export const ALL_CATALOG_PRODUCTS: CatalogProduct[] = [
  ...INDIVIDUAL_PRODUCTS,
  ...SEMESTER_PACKAGES,
];

export function getProductById(
  id: string,
  catalog: CatalogProduct[] = ALL_CATALOG_PRODUCTS
): CatalogProduct | undefined {
  return catalog.find((product) => product.id === id);
}

export function getSemesterOverviews(): SemesterOverview[] {
  return SEMESTERS.map((semester) => {
    const subjects = INITIAL_SUBJECTS.filter((s) => s.semester === semester);
    const publishedSubjects = subjects.filter((s) => s.isPublished).length;
    const pkgs = SEMESTER_PACKAGES.filter((p) => p.semester === semester);
    const availablePackages = pkgs.filter((p) => p.isAvailable).length;
    const domainsWithSubjects = Array.from(
      new Set(subjects.map((s) => s.domainId))
    ) as DomainId[];

    let status: SemesterOverview["status"] = "coming-soon";
    if (subjects.length > 0 && publishedSubjects === subjects.length) {
      status = "available";
    } else if (subjects.length > 0) {
      status = "partial";
    }

    return {
      semester,
      label: `Semester ${semester}`,
      totalSubjects: subjects.length,
      publishedSubjects,
      availablePackages,
      totalPackagesDefined: pkgs.length,
      domainsWithSubjects,
      status,
    };
  });
}

export function getDomainStats(domainId: DomainId) {
  const subjects = INITIAL_SUBJECTS.filter((s) => s.domainId === domainId);
  const publishedSubjects = subjects.filter((s) => s.isPublished).length;
  const pkgs = SEMESTER_PACKAGES.filter((p) => p.domainId === domainId);
  const availablePackages = pkgs.filter((p) => p.isAvailable).length;
  const activeSemesters = Array.from(new Set(subjects.map((s) => s.semester))).sort(
    (a, b) => a - b
  ) as SemesterNumber[];

  return {
    domainId,
    totalSubjects: subjects.length,
    publishedSubjects,
    totalPackagesDefined: pkgs.length,
    availablePackages,
    activeSemesters,
  };
}

export function getCatalogSummary() {
  const totalSubjects = INITIAL_SUBJECTS.length;
  const publishedSubjects = INITIAL_SUBJECTS.filter((s) => s.isPublished).length;
  const totalPackages = SEMESTER_PACKAGES.length;
  const availablePackages = SEMESTER_PACKAGES.filter((p) => p.isAvailable).length;

  return {
    totalDomains: DOMAINS.length,
    totalSemesters: SEMESTERS.length,
    totalSubjects,
    publishedSubjects,
    totalPackages,
    availablePackages,
  };
}

export function getSemesterOrdinal(semester: number): string {
  const suffixes: Record<number, string> = { 1: "st", 2: "nd", 3: "rd" };
  return `${semester}${suffixes[semester] ?? "th"}`;
}
