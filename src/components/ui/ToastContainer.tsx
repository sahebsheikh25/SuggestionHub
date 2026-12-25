"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useCart } from "@/hooks/useCart";

export function ToastContainer() {
  const { toasts, dismissToast } = useCart();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-24 right-4 z-50 flex w-full max-w-sm flex-col gap-2 pl-4 sm:right-5 sm:pl-0 lg:bottom-5"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const styles =
            toast.tone === "success"
              ? "border-emerald-400/40 bg-void/95 text-emerald-100"
              : toast.tone === "warning"
                ? "border-amber-400/40 bg-void/95 text-amber-100"
                : "border-cyan-neon/40 bg-void/95 text-cyan-50";

          const Icon =
            toast.tone === "success"
              ? CheckCircle2
              : toast.tone === "warning"
                ? AlertTriangle
                : Info;

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 text-sm shadow-glass backdrop-blur-xl ${styles}`}
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="flex-1 leading-snug">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-steel-400 transition-colors hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
