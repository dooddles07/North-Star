"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";

import { ProductCard } from "./product-card";
import { FilterRail } from "./filter-rail";
import { PARTS, CATEGORIES, type CategorySlug } from "@/lib/catalog";
import {
  applyFilters,
  facetCounts,
  EMPTY_FILTERS,
  SORT_OPTIONS,
  type FilterState,
  type SortKey,
} from "@/lib/filters";
import { useGarage } from "@/store/garage";
import { useHydrated } from "@/components/fitment/active-vehicle";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug);

function isCategory(value: string): value is CategorySlug {
  return (CATEGORY_SLUGS as readonly string[]).includes(value);
}

/** Deep links: /shop?category=brakes&sort=newest&fit=1 */
function seedFromParams(params: URLSearchParams): FilterState {
  const category = params.get("category");
  const sort = params.get("sort");
  return {
    ...EMPTY_FILTERS,
    categories: category && isCategory(category) ? [category] : [],
    sort: sort && SORT_OPTIONS.some((o) => o.key === sort) ? (sort as SortKey) : "relevance",
    fitmentOnly: params.get("fit") === "1",
  };
}

export function ShopBrowser() {
  const params = useSearchParams();
  const hydrated = useHydrated();
  const active = useGarage((s) => s.active);

  const paramKey = params.toString();
  const [filters, setFilters] = useState<FilterState>(() => seedFromParams(params));
  const [settling, setSettling] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Re-seed when the URL changes. Adjusting state during render is the
  // sanctioned pattern here - it avoids a wasted commit with stale filters.
  const [lastParamKey, setLastParamKey] = useState(paramKey);
  if (paramKey !== lastParamKey) {
    setLastParamKey(paramKey);
    setFilters(seedFromParams(params));
  }

  const settleTimer = useRef<number | undefined>(undefined);

  // Brief skeleton on filter change - makes the swap legible instead of instant.
  const settle = () => {
    window.clearTimeout(settleTimer.current);
    setSettling(true);
    settleTimer.current = window.setTimeout(() => setSettling(false), 260);
  };

  useEffect(() => () => window.clearTimeout(settleTimer.current), []);

  const results = useMemo(
    () => applyFilters(PARTS, filters, hydrated ? active : null),
    [filters, active, hydrated],
  );

  const counts = useMemo(
    () => facetCounts(PARTS, filters, hydrated ? active : null),
    [filters, active, hydrated],
  );

  const change = (next: Partial<FilterState>) => {
    settle();
    setFilters((prev) => ({ ...prev, ...next }));
  };

  const reset = () => {
    settle();
    setFilters({ ...EMPTY_FILTERS, sort: filters.sort });
  };

  return (
    <div className="mx-auto max-w-[1600px] px-4 pb-24 pt-28 sm:px-6 lg:px-10">
      <header className="mb-10 border-b border-steel pb-8">
        <p className="spec mb-3 text-signal-hot">Catalogue</p>
        <h1 className="heading-tight text-4xl font-bold text-chrome sm:text-5xl">All parts</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-chrome-dim">
          {PARTS.length} SKUs across six systems. Every listing carries a fitment table you can
          check before you buy.
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-[16rem_1fr]">
        {/* Desktop rail */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <FilterRail filters={filters} counts={counts} onChange={change} onReset={reset} />
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="spec" aria-live="polite">
              {results.length} {results.length === 1 ? "part" : "parts"}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="flex h-11 items-center gap-2 border border-steel px-4 text-xs font-semibold uppercase tracking-wider text-chrome transition-colors hover:border-signal lg:hidden"
              >
                <SlidersHorizontal className="size-3.5" aria-hidden />
                Filters
              </button>

              <label className="flex items-center gap-2">
                <span className="spec">Sort</span>
                <select
                  value={filters.sort}
                  onChange={(e) => change({ sort: e.target.value as SortKey })}
                  className="h-11 border border-steel bg-carbon px-3 text-sm text-chrome transition-colors hover:border-steel-bright focus:border-signal focus:outline-none"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {settling ? (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <li key={i} className="border border-steel bg-surface">
                  <Skeleton className="aspect-square w-full rounded-none bg-surface-raised" />
                  <div className="space-y-3 p-4">
                    <Skeleton className="h-3 w-24 rounded-none bg-surface-raised" />
                    <Skeleton className="h-4 w-3/4 rounded-none bg-surface-raised" />
                    <Skeleton className="h-6 w-20 rounded-none bg-surface-raised" />
                  </div>
                </li>
              ))}
            </ul>
          ) : results.length === 0 ? (
            <EmptyState onReset={reset} />
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((part, i) => (
                <li key={part.id} className="min-w-0">
                  <ProductCard part={part} priority={i < 3} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Mobile filter sheet */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-carbon/80 backdrop-blur-sm"
          />
          <div className="absolute inset-y-0 right-0 flex w-[min(88vw,22rem)] flex-col border-l border-steel bg-carbon">
            <div className="flex items-center justify-between border-b border-steel px-5 py-4">
              <span className="font-display text-sm text-chrome">Filters</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className="grid size-11 place-items-center text-chrome-dim hover:text-chrome"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <FilterRail filters={filters} counts={counts} onChange={change} onReset={reset} />
            </div>
            <div className="border-t border-steel p-4">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className={cn(
                  "flex h-12 w-full items-center justify-center border border-signal bg-signal",
                  "text-xs font-semibold uppercase tracking-wider text-white",
                )}
              >
                Show {results.length} {results.length === 1 ? "part" : "parts"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Never a dead end - name what was filtered out and offer the way back. */
function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="border border-steel bg-surface px-6 py-20 text-center">
      <h2 className="heading-tight text-2xl font-bold text-chrome">No parts match those filters</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-chrome-dim">
        That combination is too narrow. Try widening the price ceiling, removing a brand, or
        turning off the fitment-only filter to see parts that need verification.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-7 inline-flex h-12 items-center border border-signal bg-signal px-7 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-signal-hot"
      >
        Clear all filters
      </button>
    </div>
  );
}
