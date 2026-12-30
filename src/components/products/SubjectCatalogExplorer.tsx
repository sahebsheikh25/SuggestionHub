"use client";

import { useMemo, useState } from "react";
import { Filter, RotateCcw, Search } from "lucide-react";
import { ALL_CATALOG_PRODUCTS } from "@/data/catalog";
import { DOMAINS } from "@/data/domains";
import { SEMESTERS } from "@/config/site";
import { ProductCard } from "@/components/products/ProductCard";
import { PackageCard } from "@/components/packages/PackageCard";
import type { CatalogProduct, IndividualProduct, SemesterPackageProduct } from "@/types/product";

type SortOption = "newest" | "price-asc" | "price-desc" | "code-asc";
type TypeFilter = "all" | "individual" | "package";
type AvailabilityFilter = "all" | "available" | "orderable" | "coming-soon";

export function SubjectCatalogExplorer({
  initialDomain = "all",
  initialSemester = "all",
}: {
  initialDomain?: string;
  initialSemester?: string;
}) {
  const [query, setQuery] = useState("");
  const [domainFilter, setDomainFilter] = useState(initialDomain);
  const [semesterFilter, setSemesterFilter] = useState(initialSemester);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  const filtered = useMemo<CatalogProduct[]>(() => {
    const q = query.trim().toLowerCase();

    const list = ALL_CATALOG_PRODUCTS.filter((item) => {
      if (domainFilter !== "all" && item.domainId !== domainFilter) return false;
      if (semesterFilter !== "all" && String(item.semester) !== semesterFilter) return false;
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      if (availabilityFilter === "available" && !item.isAvailable) return false;
      if (availabilityFilter === "orderable" && !item.isOrderable) return false;
      if (availabilityFilter === "coming-soon" && item.isAvailable) return false;

      if (q) {
        if (item.type !== "package") {
          const match =
            item.paperName.toLowerCase().includes(q) ||
            item.paperCode.toLowerCase().includes(q) ||
            item.department.toLowerCase().includes(q);
          if (!match) return false;
        } else {
          const matchTitle = item.title.toLowerCase().includes(q);
          const matchIncluded = item.includedSubjects.some(
            (s) =>
              s.paperName.toLowerCase().includes(q) ||
              s.paperCode.toLowerCase().includes(q)
          );
          if (!matchTitle && !matchIncluded) return false;
        }
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "code-asc") {
        const codeA = a.type !== "package" ? a.paperCode : a.slug;
        const codeB = b.type !== "package" ? b.paperCode : b.slug;
        return codeA.localeCompare(codeB);
      }
      return b.addedAt.localeCompare(a.addedAt);
    });
  }, [query, domainFilter, semesterFilter, typeFilter, availabilityFilter, sortBy]);

  const packages = filtered.filter((p): p is SemesterPackageProduct => p.type === "package");
  const individuals = filtered.filter((p): p is IndividualProduct => p.type === "individual");

  const resetFilters = () => {
    setQuery("");
    setDomainFilter("all");
    setSemesterFilter("all");
    setTypeFilter("all");
    setAvailabilityFilter("all");
    setSortBy("newest");
  };

  return (
    <div className="space-y-8">
      {/* Filter Toolbar */}
      <div className="cyber-panel p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-cyan-neon">
            <Filter className="h-4 w-4" /> Filter & Search Catalog
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-steel-300 transition-colors hover:border-cyan-neon/40 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-steel-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search subject or paper code..."
              aria-label="Search subjects or paper codes"
              className="cyber-input pl-10 text-sm"
            />
          </div>

          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            aria-label="Filter by department"
            className="cyber-input text-sm"
          >
            <option value="all">All Departments</option>
            {DOMAINS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.code}
              </option>
            ))}
          </select>

          <select
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
            aria-label="Filter by semester"
            className="cyber-input text-sm"
          >
            <option value="all">All Semesters</option>
            {SEMESTERS.map((s) => (
              <option key={s} value={String(s)}>
                Semester {s}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
            aria-label="Filter by product type"
            className="cyber-input text-sm"
          >
            <option value="all">All Types</option>
            <option value="individual">Individual (₹29 + FREE Micro)</option>
            <option value="package">Semester Bundle (₹149)</option>
          </select>

          <div className="grid grid-cols-2 gap-2 lg:col-span-1 lg:grid-cols-1">
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value as AvailabilityFilter)}
              aria-label="Filter by availability"
              className="cyber-input text-sm"
            >
              <option value="all">All Statuses</option>
              <option value="available">Available (Verified PDFs)</option>
              <option value="orderable">Order Request Open</option>
              <option value="coming-soon">Coming Soon</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
          <p className="font-mono text-sm text-steel-300">
            Showing <span className="font-bold text-white">{filtered.length}</span> results (
            {individuals.length} subjects, {packages.length} packages)
          </p>
          <div className="flex items-center gap-2">
            <label htmlFor="catalog-sort" className="font-mono text-xs uppercase text-steel-300">
              Sort:
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-lg border border-slate-600 bg-void px-3 py-2 font-mono text-xs text-white focus:border-cyan-neon focus:outline-none"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="code-asc">Paper Code (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="cyber-panel p-12 text-center">
          <p className="font-display text-lg uppercase tracking-wider text-white">
            No matching subjects found
          </p>
          <p className="mt-2 text-sm text-steel-400">
            Try clearing your search or selecting another department or semester. Note that
            unpublished semesters are marked Coming Soon until owner subject lists are added.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="cyber-btn-secondary mt-6 py-2.5 text-[11px]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {packages.length > 0 && (
            <section className="space-y-4">
              <h3 className="font-display text-lg uppercase tracking-wider text-violet-neon">
                Complete Semester Packages ({packages.length})
              </h3>
              <div className="grid gap-6">
                {packages.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} />
                ))}
              </div>
            </section>
          )}

          {individuals.length > 0 && (
            <section className="space-y-4">
              <h3 className="font-display text-lg uppercase tracking-wider text-cyan-neon">
                Individual Subject Suggestions ({individuals.length})
              </h3>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {individuals.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
