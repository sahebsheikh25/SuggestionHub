"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Package, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { useCart } from "@/hooks/useCart";
import { formatINR } from "@/lib/pricing";

export function CartDrawer() {
  const pathname = usePathname();
  const { cart, isDrawerOpen, closeDrawer, removeFromCart } = useCart();
  const prevOverflowRef = useRef<string>("");

  // Close drawer cleanly on route change (including browser Back/Forward)
  useEffect(() => {
    closeDrawer();
  }, [pathname, closeDrawer]);

  useEffect(() => {
    if (!isDrawerOpen) return;
    if (document.body.style.overflow !== "hidden") {
      prevOverflowRef.current = document.body.style.overflow;
    }
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflowRef.current;
      window.removeEventListener("keydown", onKey);
    };
  }, [isDrawerOpen, closeDrawer]);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            key="cart-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: "none" }}
            transition={{ duration: 0.18 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-[60] bg-black/75"
          />

          <motion.aside
            key="cart-drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Cart"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%", pointerEvents: "none" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
            className="fixed inset-y-0 right-0 z-[61] flex w-full max-w-md flex-col border-l border-cyan-neon/25 bg-[#050914] shadow-glass"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-cyan-neon" />
                <h2 className="font-display text-sm uppercase tracking-[0.18em] text-white">
                  Your Cart ({cart.itemCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close cart drawer"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-steel-300 transition-colors hover:border-cyan-neon/40 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-neon/25 bg-navy-900/70 text-cyan-neon/70">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <p className="font-display text-sm uppercase tracking-wider text-white">
                    Cart is empty
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-steel-400">
                    Browse departments and semesters to inspect subject suggestions and
                    complete semester packages.
                  </p>
                  <Link
                    href="/subjects"
                    onClick={closeDrawer}
                    className="cyber-btn-secondary mt-6 py-2.5 text-[11px]"
                  >
                    Browse Subjects
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  {cart.items.map((item) => (
                    <li
                      key={item.productId}
                      className="rounded-xl border border-white/10 bg-navy-900/60 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-md px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                                item.product.type === "micro_suggestion"
                                  ? "border border-[#20D9FF]/35 bg-[#20D9FF]/15 text-[#20D9FF]"
                                  : item.product.type === "package"
                                    ? "bg-violet-electric/15 text-violet-neon"
                                    : "bg-[#FF8A24]/15 text-[#FFAA45]"
                              }`}
                            >
                              {item.product.type === "package"
                                ? "Complete Package"
                                : item.product.type === "micro_suggestion"
                                  ? "Micro Suggestion"
                                  : "Complete Suggestion"}
                            </span>
                            <span className="font-mono text-[10px] text-steel-400">
                              {item.product.department} • Sem {item.product.semester}
                            </span>
                          </div>
                          <p className="mt-2 font-sans text-base font-semibold text-white">
                            {item.product.title}
                          </p>
                          {item.product.type !== "package" ? (
                            <p className="font-mono text-xs text-steel-300">
                              {item.product.paperCode} • {item.product.paperType}
                            </p>
                          ) : (
                            <p className="mt-1 flex items-center gap-1.5 font-mono text-xs text-violet-neon">
                              <Package className="h-3.5 w-3.5" />
                              {item.product.totalSubjects} subjects included
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className="font-mono text-sm font-bold text-white">
                            {formatINR(item.unitPrice)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId)}
                            aria-label={`Remove ${item.product.title}`}
                            className="rounded-lg p-1.5 text-steel-500 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cart.items.length > 0 && (
              <div className="border-t border-white/10 bg-navy-950/90 p-6">
                <div className="flex items-center justify-between text-sm text-steel-300">
                  <span>Subtotal</span>
                  <span className="font-mono text-white">{formatINR(cart.subtotal)}</span>
                </div>
                {cart.netSavings > 0 && (
                  <div className="mt-1.5 flex items-center justify-between text-xs text-emerald-400">
                    <span>Package Savings</span>
                    <span className="font-mono">-{formatINR(cart.netSavings)}</span>
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="font-display text-xs uppercase tracking-wider text-white">
                    Total Payable
                  </span>
                  <span className="font-mono text-lg font-bold text-cyan-neon">
                    {formatINR(cart.total)}
                  </span>
                </div>
                <div className="mt-5 flex flex-col gap-2.5">
                  <Link
                    href="/checkout"
                    onClick={closeDrawer}
                    className="cyber-btn-primary w-full"
                  >
                    Proceed to Checkout <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="cyber-btn-secondary w-full py-2.5 text-[11px]"
                  >
                    Manage Cart
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
