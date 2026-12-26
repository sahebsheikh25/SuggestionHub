"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  FileText,
  GraduationCap,
  Home,
  Info,
  Layers,
  Mail,
  Menu,
  ShieldCheck,
  ShoppingBag,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BRAND } from "@/config/site";
import { useCart } from "@/hooks/useCart";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { cn } from "@/lib/utils";

const DESKTOP_LINKS = [
  { href: "/", label: "Home" },
  { href: "/domains", label: "Domains" },
  { href: "/semesters", label: "Semesters" },
  { href: "/subjects", label: "Subjects" },
  { href: "/calendar", label: "Calendar" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const MOBILE_PRIMARY_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/domains", label: "Domains", icon: Layers },
  { href: "/semesters", label: "Semesters", icon: GraduationCap },
  { href: "/subjects", label: "Subjects", icon: BookOpen },
];

const MORE_SECONDARY_LINKS = [
  { href: "/calendar", label: "Academic Calendar", icon: CalendarDays },
  { href: "/about", label: `About ${BRAND.name}`, icon: Info },
  { href: "/about/sn-security", label: `About ${BRAND.parentBrand}`, icon: ShieldCheck },
  { href: "/contact", label: "Contact & Support", icon: Mail },
  { href: "/policies/privacy", label: "Privacy Policy", icon: FileText },
  { href: "/policies/terms", label: "Terms & Conditions", icon: FileText },
  { href: "/policies/refund", label: "Refund Policy", icon: FileText },
];

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname() || "/";
  const { cart, hydrated, openDrawer, closeDrawer } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const prevOverflowRef = useRef<string>("");

  const itemCount = hydrated ? cart.itemCount : 0;
  const isMoreRouteActive =
    isRouteActive(pathname, "/calendar") ||
    isRouteActive(pathname, "/about") ||
    isRouteActive(pathname, "/contact") ||
    isRouteActive(pathname, "/cart") ||
    isRouteActive(pathname, "/checkout") ||
    isRouteActive(pathname, "/order-confirmation") ||
    isRouteActive(pathname, "/policies");

  const closeMore = () => setMoreOpen(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus automatically whenever route changes (including browser Back/Forward)
  useEffect(() => {
    setMoreOpen(false);
    closeDrawer();
  }, [pathname, closeDrawer]);

  // Close mobile sheet if resized up to desktop breakpoint
  useEffect(() => {
    if (!moreOpen) return;
    const onResize = () => {
      if (window.innerWidth >= 1024) setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, [moreOpen]);

  // Lock body scroll cleanly while the mobile "More" sheet is open
  useEffect(() => {
    if (!moreOpen) return;
    if (document.body.style.overflow !== "hidden") {
      prevOverflowRef.current = document.body.style.overflow;
    }
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflowRef.current;
    };
  }, [moreOpen]);

  return (
    <>
      {/* ======================================================= */}
      {/* TOP BAR: Floating glass pill on desktop; crisp mobile   */}
      {/* ======================================================= */}
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 transition-colors duration-200",
          "lg:px-6 lg:pt-3"
        )}
      >
        <div
          className={cn(
            "mx-auto max-w-7xl transition-shadow duration-200",
            "lg:rounded-2xl lg:bg-gradient-to-r lg:from-cyan-neon/35 lg:via-white/10 lg:to-violet-electric/35 lg:p-[1px]",
            scrolled
              ? "lg:shadow-[0_12px_36px_rgba(0,0,0,0.65),0_0_24px_rgba(0,240,255,0.08)]"
              : "lg:shadow-[0_8px_28px_rgba(0,0,0,0.45)]"
          )}
        >
          <div
            className={cn(
              "flex h-16 items-center justify-between gap-2 px-3 transition-colors duration-200 min-[360px]:px-4 sm:px-6 lg:h-[68px] lg:rounded-[15px]",
              "border-b border-cyan-neon/15 lg:border-b-0",
              scrolled
                ? "bg-[#03050a]/95 lg:backdrop-blur-xl"
                : "bg-[#03050a]/90 lg:backdrop-blur-md"
            )}
          >
            {/* Brand */}
            <Link
              href="/"
              onClick={closeMore}
              className="min-w-0 shrink touch-manipulation focus:outline-none"
            >
              <BrandLogo />
            </Link>

            {/* Desktop Floating Pill Navigation */}
            <nav
              aria-label="Main navigation"
              className="hidden items-center gap-1 rounded-xl border border-white/10 bg-navy-950/75 p-1 lg:flex"
            >
              {DESKTOP_LINKS.map((link) => {
                const active = isRouteActive(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative whitespace-nowrap rounded-lg px-3.5 py-2 font-sans text-[14.5px] font-semibold tracking-wide transition-colors",
                      active
                        ? "border border-cyan-neon/35 bg-gradient-to-r from-cyan-neon/15 to-violet-electric/15 text-cyan-neon shadow-[0_0_16px_rgba(0,240,255,0.16)]"
                        : "border border-transparent text-steel-200 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Cart Action + Mobile Hamburger Menu */}
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  closeMore();
                  openDrawer();
                }}
                aria-label={`Open shopping cart with ${itemCount} items`}
                className="relative flex h-10 touch-manipulation items-center gap-1.5 rounded-xl border border-cyan-neon/35 bg-navy-900/90 px-2.5 font-mono text-xs font-bold uppercase tracking-wider text-cyan-neon transition-colors duration-200 hover:border-cyan-neon hover:bg-cyan-neon/15 active:scale-[0.97] sm:gap-2 sm:px-3.5"
              >
                <ShoppingBag className="h-4 w-4" />
                <span className="hidden sm:inline">Cart</span>
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gradient-to-r from-cyan-neon to-violet-electric px-1.5 font-mono text-[11px] font-bold text-obsidian">
                  {itemCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                aria-label={moreOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={moreOpen}
                aria-controls="mobile-more-sheet"
                className="flex h-10 w-10 touch-manipulation items-center justify-center rounded-xl border border-white/20 bg-navy-900/90 text-[#F5F7FF] transition-colors hover:border-[#20D9FF]/60 hover:text-[#20D9FF] lg:hidden"
              >
                {moreOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ======================================================= */}
      {/* MOBILE APP-STYLE FIXED BOTTOM NAVIGATION (5 items)      */}
      {/* No nested backdrop-blur or shared layoutId to avoid     */}
      {/* mobile compositor blur/ghosting artifacts.              */}
      {/* ======================================================= */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 px-3 pt-1 lg:hidden"
        style={{ paddingBottom: "max(env(safe-area-inset-bottom), 0.625rem)" }}
      >
        <div className="mx-auto max-w-md rounded-2xl border border-cyan-neon/30 bg-[#050914]/95 p-1.5 shadow-[0_10px_32px_rgba(0,0,0,0.85),0_0_20px_rgba(0,240,255,0.12)]">
          <ul className="grid grid-cols-5 items-center gap-0.5">
            {MOBILE_PRIMARY_LINKS.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(pathname, item.href);
              return (
                <li key={item.href} className="min-w-0">
                  <Link
                    href={item.href}
                    onClick={closeMore}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-[52px] touch-manipulation flex-col items-center justify-center gap-1 rounded-xl border px-0.5 py-1.5 transition-colors active:scale-95 min-[360px]:px-1",
                      active
                        ? "border-cyan-neon/40 bg-gradient-to-b from-cyan-neon/20 to-violet-electric/15 text-cyan-neon"
                        : "border-transparent text-steel-200 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className="max-w-full truncate font-sans text-[10px] font-semibold leading-none tracking-normal min-[360px]:text-[11px] min-[360px]:tracking-wide">
                      {item.label}
                    </span>
                  </Link>
                </li>
              );
            })}

            {/* 5th Item: More (opens bottom sheet) */}
            <li className="min-w-0">
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                aria-expanded={moreOpen}
                aria-controls="mobile-more-sheet"
                className={cn(
                  "flex min-h-[52px] w-full touch-manipulation flex-col items-center justify-center gap-1 rounded-xl border px-1 py-1.5 transition-colors active:scale-95",
                  moreOpen || isMoreRouteActive
                    ? "border-violet-electric/45 bg-gradient-to-b from-violet-electric/20 to-cyan-neon/15 text-cyan-neon"
                    : "border-transparent text-steel-200 hover:bg-white/5 hover:text-white"
                )}
              >
                <span className="relative">
                  {moreOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                  {itemCount > 0 && !moreOpen && (
                    <span
                      aria-hidden="true"
                      className="absolute -right-1.5 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gradient-to-r from-cyan-neon to-violet-electric px-1 font-mono text-[9px] font-bold text-obsidian"
                    >
                      {itemCount}
                    </span>
                  )}
                </span>
                <span className="max-w-full truncate font-sans text-[10px] font-semibold leading-none tracking-normal min-[360px]:text-[11px] min-[360px]:tracking-wide">
                  More
                </span>
              </button>
            </li>
          </ul>
        </div>
      </nav>

      {/* ======================================================= */}
      {/* MOBILE "MORE" BOTTOM SHEET (z-[60]/z-[61], instant close)*/}
      {/* ======================================================= */}
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.div
              key="mobile-more-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, pointerEvents: "none" }}
              transition={{ duration: 0.18 }}
              onClick={closeMore}
              className="fixed inset-0 z-[60] bg-black/75 lg:hidden"
            />

            <motion.div
              key="mobile-more-panel"
              id="mobile-more-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="More navigation links"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%", pointerEvents: "none" }}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
              className="fixed inset-x-0 bottom-0 z-[61] max-h-[82vh] overflow-y-auto rounded-t-3xl border-t border-cyan-neon/35 bg-[#050914] px-5 pt-3 shadow-[0_-12px_40px_rgba(0,0,0,0.85)] lg:hidden"
              style={{ paddingBottom: "max(env(safe-area-inset-bottom), 1.5rem)" }}
            >
              {/* Drag indicator bar */}
              <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-white/20" />

              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div className="min-w-0">
                  <p className="font-display text-base font-bold tracking-[0.04em] text-white">
                    {BRAND.name}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-neon">
                    {BRAND.signature}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeMore}
                  aria-label="Close menu"
                  className="flex h-9 w-9 shrink-0 touch-manipulation items-center justify-center rounded-xl border border-white/15 bg-navy-900 text-steel-200 transition-colors hover:border-cyan-neon/45 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Quick Cart & Checkout Row */}
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Link
                  href="/cart"
                  onClick={closeMore}
                  className="cyber-btn-secondary min-h-[46px] touch-manipulation px-3 py-2.5 text-xs"
                >
                  <ShoppingBag className="h-4 w-4" /> Cart ({itemCount})
                </Link>
                <Link
                  href="/checkout"
                  onClick={closeMore}
                  className="cyber-btn-primary min-h-[46px] touch-manipulation px-3 py-2.5 text-xs"
                >
                  Checkout <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {/* Secondary Pages */}
              <ul className="mt-4 space-y-1.5">
                {MORE_SECONDARY_LINKS.map((link) => {
                  const Icon = link.icon;
                  const active = isRouteActive(pathname, link.href);
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={closeMore}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-[46px] touch-manipulation items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-colors",
                          active
                            ? "border-cyan-neon/45 bg-cyan-neon/15 text-cyan-neon"
                            : "border-white/10 bg-navy-950/90 text-steel-100 hover:border-cyan-neon/35 hover:bg-navy-900"
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <Icon className="h-4 w-4 shrink-0 text-cyan-neon" />
                          <span>{link.label}</span>
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-steel-400" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
