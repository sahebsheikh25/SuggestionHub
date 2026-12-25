"use client";

import { BookOpen, Cpu, FileSpreadsheet, FileText } from "lucide-react";
import { BrandLogoMark } from "@/components/ui/BrandLogo";

/**
 * Rich animated CSS fallback for mobile devices, WebGL-disabled browsers,
 * or users with reduced-motion preference.
 */
export function HeroFallbackVisual() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
    >
      <div className="relative h-72 w-72 sm:h-80 sm:w-80">
        <div className="absolute inset-0 rounded-full border border-cyan-neon/30 shadow-[0_0_40px_rgba(0,240,255,0.12)]" />
        <div className="absolute inset-5 rounded-full border border-dashed border-violet-electric/40" />
        <div className="absolute inset-12 rounded-full border border-blue-400/25 bg-gradient-to-br from-cyan-neon/15 via-transparent to-violet-electric/20 backdrop-blur-sm" />

        {/* Central SuggestionHub emblem */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-[#20D9FF]/50 bg-[#090D18]/90 shadow-[0_0_28px_rgba(32,217,255,0.28)]">
            <BrandLogoMark className="h-14 w-14" />
          </div>
        </div>

        {/* Floating academic elements */}
        <div className="animate-float-soft absolute left-0 top-6 flex items-center gap-2 rounded-xl border border-cyan-neon/40 bg-navy-950/95 px-3.5 py-2 shadow-glass">
          <BookOpen className="h-4 w-4 text-cyan-neon" />
          <span className="font-mono text-xs font-bold tracking-wider text-white">CSE-CS</span>
        </div>

        <div
          className="animate-float-soft absolute right-0 top-12 flex items-center gap-2 rounded-xl border border-violet-electric/45 bg-navy-950/95 px-3.5 py-2 shadow-glass"
          style={{ animationDelay: "1s" }}
        >
          <Cpu className="h-4 w-4 text-violet-neon" />
          <span className="font-mono text-xs font-bold tracking-wider text-white">CSE-AI</span>
        </div>

        <div
          className="animate-float-soft absolute bottom-8 left-3 flex items-center gap-2 rounded-xl border border-sky-400/40 bg-navy-950/95 px-3.5 py-2 shadow-glass"
          style={{ animationDelay: "1.9s" }}
        >
          <FileText className="h-4 w-4 text-sky-400" />
          <span className="font-mono text-xs tracking-wider text-white">QUESTION PAPER</span>
        </div>

        <div
          className="animate-float-soft absolute bottom-4 right-2 flex items-center gap-2 rounded-xl border border-cyan-neon/35 bg-navy-950/95 px-3 py-2 shadow-glass"
          style={{ animationDelay: "2.6s" }}
        >
          <FileSpreadsheet className="h-4 w-4 text-cyan-neon" />
          <span className="font-mono text-xs tracking-wider text-white">SEM 7</span>
        </div>
      </div>
    </div>
  );
}
