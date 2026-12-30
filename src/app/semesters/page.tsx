import type { Metadata } from "next";
import { SemesterExplorer } from "@/components/semesters/SemesterExplorer";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { BrandSceneAccent } from "@/components/three/BrandSceneAccent";

export const metadata: Metadata = {
  title: "Semesters",
  description:
    "Explore MAKAUT B.Tech Semesters 1 through 8 with subject counts, published suggestions, and package availability.",
};

export default function SemestersPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <SectionHeader
            eyebrow="Semester Timeline"
            title="All Eight"
            highlight="Semesters"
            description="Browse all eight semesters across CSE, CSE-CS, and CSE-AI with real MAKAUT theory subject counts, verified PDF availability, and eligible semester bundles."
          />
        </div>
        <div className="lg:col-span-4">
          <BrandSceneAccent variant="orbit" className="h-36 w-full sm:h-44" />
        </div>
      </div>
      <div className="mt-8">
        <SemesterExplorer />
      </div>
    </div>
  );
}
