import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-neon/35 bg-navy-900/80 text-cyan-neon">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <p className="mt-6 font-mono text-xs uppercase tracking-[0.26em] text-cyan-neon">
        404 // Route Not Found
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-wide text-white">
        Page Unavailable
      </h1>
      <p className="mt-3 text-sm text-steel-400">
        The requested route does not exist inside the SuggestionHub platform.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="cyber-btn-primary">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
        <Link href="/subjects" className="cyber-btn-secondary">
          Browse Subjects
        </Link>
      </div>
    </div>
  );
}
