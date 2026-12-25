"use client";

import { WhyChooseSection } from "@/components/home/WhyChooseSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";

export function ScrollShowcase() {
  return (
    <div className="space-y-20">
      {/* Why Choose SuggestionHub — Animated 4-Card Feature Showcase */}
      <WhyChooseSection />

      {/* How It Works — Animated 4-Step Futuristic Journey */}
      <HowItWorksSection />
    </div>
  );
}
