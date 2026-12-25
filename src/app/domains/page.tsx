import type { Metadata } from "next";
import { DomainCards } from "@/components/domains/DomainCards";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { BrandSceneAccent } from "@/components/three/BrandSceneAccent";

export const metadata: Metadata = {
  title: "Domains",
  description:
    "Choose your MAKAUT B.Tech engineering department: CSE, CSE-AI, or CSE-CS (Cyber Security).",
};

export default function DomainsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <SectionHeader
            eyebrow="Department Selection"
            title="Choose Your"
            highlight="Engineering Domain"
            description="Each department maintains an independent subject catalog and semester roadmap. Common codes like HSMC701 remain listed separately per domain."
          />
        </div>
        <div className="lg:col-span-4">
          <BrandSceneAccent variant="orbit" className="h-36 w-full sm:h-44" />
        </div>
      </div>
      <div className="mt-8">
        <DomainCards />
      </div>
    </div>
  );
}
