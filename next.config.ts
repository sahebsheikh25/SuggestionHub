import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import type { NextConfig } from "next";

export default function createNextConfig(phase: string): NextConfig {
  return {
    // Keep dev and production build artifacts isolated so running `npm run dev`
    // and `npm run build` never overwrite each other's manifests or chunks.
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    reactStrictMode: true,
    images: {
      unoptimized: true,
    },
    poweredByHeader: false,
    transpilePackages: ["three"],
  };
}
