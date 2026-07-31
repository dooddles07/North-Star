"use client";

import { SlidersHorizontal, X } from "lucide-react";

import { BRANDS, CATEGORIES, PRICE_BOUNDS } from "@/lib/catalog";
import type { CategorySlug } from "@/lib/catalog";
import { activeFilterCount, type FilterState } from "@/lib/filters";
import { money } from "@/lib/format";
import { formatVehicle } from "@/lib/vehicles";
import { useGarage } from "@/store/garage";
import { cn } from "@/lib/utils";

export function FilterRail({
  filters,
  counts,
  onChange,
  onReset,
}: {
  filters: FilterState;
  counts: { categories: Record<string, number>; brands: Record<string, number> };
  onChange: (next: Partial<FilterState>) => void;
  onReset: () => void;
}) {
  const active = useGarage((s) => s.active);
  const activeCount = activeFilterCount(filters);
  const [min, max] = PRICE_BOUNDS;

  const toggle = <T,>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h2 className="spec flex items-center gap-2 text-chrome">
          <SlidersHorizontal className="size-3.5" aria-hidden />
          Filters
        </h2>
        {activeCount > 0 ? (
          <button
            type="button"
            onClick={onReset}
            className="spec flex items-center gap-1 text-chrome-dim transition-colors hover:text-signal-hot"
          >
            Clear {activeCount}
            <X className="size-3" aria-hidden />
          </button>
        ) : null}
      </div>

      {/* Fitment */}
      <fieldset>
        <legend className="spec mb-3 text-chrome">Fitment</legend>
        {active ? (
          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={filters.fitmentOnly}
              onChange={(e) => onChange({ fitmentOnly: e.target.checked })}
              className="mt-0.5 size-4 shrink-0 accent-[var(--signal)]"
            />
            <span className="text-sm leading-snug text-chrome-dim">
              Only parts verified for my{" "}
              <span className="text-chrome">{formatVehicle(active)}</span>
            </span>
          </label>
        ) : (
          <p className="text-sm leading-snug text-chrome-dim">
            Pick a vehicle from <span className="text-chrome">Find my parts</span> to filter by
            fitment.
          </p>
        )}
      </fieldset>

      {/* Category */}
      <fieldset>
        <legend className="spec mb-3 text-chrome">System</legend>
        <ul className="space-y-1">
          {CATEGORIES.map((c) => {
            const count = counts.categories[c.slug] ?? 0;
            const checked = filters.categories.includes(c.slug);
            return (
              <li key={c.slug}>
                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-2.5 py-1.5 text-sm transition-colors",
                    checked ? "text-chrome" : "text-chrome-dim hover:text-chrome",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onChange({ categories: toggle<CategorySlug>(filters.categories, c.slug) })
                    }
                    className="size-4 shrink-0 accent-[var(--signal)]"
                  />
                  <span className="flex-1">{c.label}</span>
                  <span className="font-mono text-xs text-chrome-dim">{count}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>

      {/* Brand */}
      <fieldset>
        <legend className="spec mb-3 text-chrome">Brand</legend>
        <ul className="space-y-1">
          {BRANDS.map((brand) => {
            const count = counts.brands[brand] ?? 0;
            const checked = filters.brands.includes(brand);
            return (
              <li key={brand}>
                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-2.5 py-1.5 text-sm transition-colors",
                    checked ? "text-chrome" : "text-chrome-dim hover:text-chrome",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onChange({ brands: toggle(filters.brands, brand) })}
                    className="size-4 shrink-0 accent-[var(--signal)]"
                  />
                  <span className="flex-1">{brand}</span>
                  <span className="font-mono text-xs text-chrome-dim">{count}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>

      {/* Price */}
      <fieldset>
        <legend className="spec mb-3 text-chrome">Max price</legend>
        <input
          type="range"
          min={min}
          max={max}
          step={10}
          value={filters.maxPrice ?? max}
          onChange={(e) => {
            const v = Number(e.target.value);
            onChange({ maxPrice: v >= max ? null : v });
          }}
          aria-label="Maximum price"
          className="h-11 w-full accent-[var(--signal)]"
        />
        <div className="flex justify-between font-mono text-xs text-chrome-dim">
          <span>{money(min)}</span>
          <span className="text-chrome">{money(filters.maxPrice ?? max)}</span>
        </div>
      </fieldset>
    </div>
  );
}
