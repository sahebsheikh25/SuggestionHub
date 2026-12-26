import type { ReactNode } from "react";

/**
 * Next.js App Router route template.
 * Renders page content immediately without opacity:0 / transform wrappers
 * so mobile navigation and browser Back/Forward never stall faded or shifted.
 */
export default function Template({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
