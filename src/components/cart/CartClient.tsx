"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Info, Package, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { formatINR } from "@/lib/pricing";

export function CartClient() {
  const { cart, hydrated, removeFromCart, clearCart } = useCart();

  if (!hydrated) {
    return (
      <div className="cyber-panel p-12 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-steel-400">
          Loading cart...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {cart.notices.length > 0 && (
        <div className="space-y-2">
          {cart.notices.map((notice, idx) => (
            <div
              key={`${notice.type}-${idx}`}
              className="flex items-start gap-2.5 rounded-xl border border-cyan-neon/30 bg-cyan-neon/10 p-4 text-sm text-cyan-50"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-neon" />
              <span>{notice.message}</span>
            </div>
          ))}
        </div>
      )}

      {cart.items.length === 0 ? (
        <div className="cyber-panel flex flex-col items-center px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-neon/30 bg-navy-900/70 text-cyan-neon/80">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h2 className="mt-5 font-display text-2xl uppercase tracking-wider text-white">
            Your cart is currently empty
          </h2>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-steel-300">
            Browse CSE, CSE-AI, and CSE-CS subjects across semesters. Add Complete
            Subject Suggestions (₹29 + FREE Micro Suggestion) or Complete Semester Bundles
            (₹149 with FREE Micro notes for every subject).
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/subjects" className="cyber-btn-primary">
              Explore Subjects
            </Link>
            <Link href="/semesters" className="cyber-btn-secondary">
              Browse Semesters
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Items List */}
          <div className="space-y-4 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-xs uppercase tracking-widest text-steel-300">
                {cart.itemCount} {cart.itemCount === 1 ? "Item" : "Items"} • Quantity 1 per
                digital product
              </p>
              <button
                type="button"
                onClick={clearCart}
                className="font-mono text-xs font-semibold uppercase tracking-wider text-rose-400 transition-colors hover:text-rose-300"
              >
                Clear Cart
              </button>
            </div>

            <AnimatePresence initial={false}>
            {cart.items.map((item) => (
              <motion.div
                key={item.productId}
                layout
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: -24, scale: 0.97 }}
                transition={{ duration: 0.25 }}
                className="cyber-panel flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md border px-2.5 py-1 font-mono text-xs uppercase tracking-wider ${
                        item.product.type === "micro_suggestion"
                          ? "border-[#20D9FF]/45 bg-[#20D9FF]/15 text-[#20D9FF]"
                          : item.product.type === "package"
                            ? "border-violet-electric/45 bg-violet-electric/15 text-violet-neon"
                            : "border-[#FF8A24]/45 bg-[#FF8A24]/15 text-[#FFAA45]"
                      }`}
                    >
                      {item.product.type === "package"
                        ? "Complete Semester Package"
                        : item.product.type === "micro_suggestion"
                          ? "Micro Suggestion"
                          : "Complete Subject Suggestion"}
                    </span>
                    <span className="font-mono text-xs text-steel-300">
                      {item.product.department} • Semester {item.product.semester}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-xl font-bold tracking-wide text-white">
                    {item.product.title}
                  </h3>

                  {item.product.type !== "package" ? (
                    <p className="mt-1.5 font-mono text-xs text-steel-300">
                      {item.product.paperCode} • {item.product.paperType} • Qty: 1
                    </p>
                  ) : (
                    <div className="mt-3 rounded-xl border border-white/15 bg-void/75 p-4">
                      <p className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-violet-neon">
                        <Package className="h-4 w-4" />
                        Included Subjects ({item.product.includedSubjects.length})
                      </p>
                      <ul className="mt-2.5 grid gap-2 text-sm text-steel-200 sm:grid-cols-2">
                        {item.product.includedSubjects.map((s) => (
                          <li key={s.subjectId} className="truncate">
                            <span className="font-mono text-cyan-neon">{s.paperCode}</span>{" "}
                            — {s.paperName}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <p className="type-price font-mono font-bold text-white">
                    {formatINR(item.unitPrice)}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-rose-300 transition-colors hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </motion.div>
            ))}
            </AnimatePresence>
          </div>

          {/* Summary Panel */}
          <aside className="lg:col-span-4">
            <div className="cyber-panel sticky top-24 p-6">
              <h2 className="font-display text-lg font-bold uppercase tracking-wider text-white">
                Order Summary
              </h2>
              <div className="mt-5 space-y-3 border-b border-white/15 pb-4 text-[15px]">
                <div className="flex items-center justify-between text-steel-200">
                  <span>Items ({cart.itemCount})</span>
                  <span className="font-mono text-white">{formatINR(cart.subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-steel-200">
                  <span>Individual Value</span>
                  <span className="font-mono text-steel-300">
                    {formatINR(cart.individualEquivalentTotal)}
                  </span>
                </div>
                {cart.netSavings > 0 && (
                  <div className="flex items-center justify-between text-emerald-300">
                    <span>Package Savings</span>
                    <span className="font-mono">-{formatINR(cart.netSavings)}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="font-display text-sm uppercase tracking-wider text-white">
                  Final Payable
                </span>
                <span className="type-price font-mono font-bold text-cyan-neon">
                  {formatINR(cart.total)}
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-steel-300">
                Prices are always recalculated from the authoritative catalog — never
                trusted from browser storage.
              </p>

              <div className="mt-6 flex flex-col gap-3">
                <Link href="/checkout" className="cyber-btn-primary w-full">
                  Proceed to Checkout <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/subjects" className="cyber-btn-secondary w-full py-3 text-xs">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
