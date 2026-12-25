import type { Metadata } from "next";
import { SubjectCatalogExplorer } from "@/components/products/SubjectCatalogExplorer";
import { ExamPrepBanner } from "@/components/ui/ExamPrepBanner";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = {
  title: "Subjects & Packages",
  description:
    "Search and filter MAKAUT B.Tech subject suggestions by name, paper code, department, semester, type, availability, or price.",
};

export default function SubjectsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Complete Catalog"
        title="Subjects &"
        highlight="Semester Packages"
        description="Search by subject name or paper code. Individual subject suggestions are ₹29; complete semester packages are ₹150 and are unlocked only when every included PDF is published."
      />
      <div className="mt-7">
        <ExamPrepBanner compact />
      </div>
      <div className="mt-8">
        <SubjectCatalogExplorer />
      </div>
    </div>
  );
}
