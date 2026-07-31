import { type Part, type CategorySlug } from "./catalog";
import { fitsVehicle, type Vehicle } from "./vehicles";

export type SortKey = "relevance" | "price-asc" | "price-desc" | "rating" | "newest";

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "relevance", label: "Relevance" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "rating", label: "Top rated" },
  { key: "newest", label: "Newest" },
];

export type FilterState = {
  categories: CategorySlug[];
  brands: string[];
  maxPrice: number | null;
  fitmentOnly: boolean;
  query: string;
  sort: SortKey;
};

export const EMPTY_FILTERS: FilterState = {
  categories: [],
  brands: [],
  maxPrice: null,
  fitmentOnly: false,
  query: "",
  sort: "relevance",
};

function matchesQuery(part: Part, query: string): boolean {
  if (!query.trim()) return true;
  const haystack = [part.name, part.brand, part.sku, part.category, part.blurb]
    .join(" ")
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

export function applyFilters(
  parts: Part[],
  filters: FilterState,
  vehicle: Vehicle | null,
): Part[] {
  const filtered = parts.filter((part) => {
    if (filters.categories.length && !filters.categories.includes(part.category)) return false;
    if (filters.brands.length && !filters.brands.includes(part.brand)) return false;
    if (filters.maxPrice !== null && part.price > filters.maxPrice) return false;
    if (filters.fitmentOnly && !fitsVehicle(part.fits, vehicle)) return false;
    if (!matchesQuery(part, filters.query)) return false;
    return true;
  });

  return sortParts(filtered, filters.sort, vehicle);
}

export function sortParts(parts: Part[], sort: SortKey, vehicle: Vehicle | null): Part[] {
  const copy = [...parts];
  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price-desc":
      return copy.sort((a, b) => b.price - a.price);
    case "rating":
      return copy.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    case "newest":
      return copy.sort(
        (a, b) => Number(b.badges?.includes("new") ?? false) - Number(a.badges?.includes("new") ?? false),
      );
    default:
      // Relevance floats parts that fit the active vehicle, then bestsellers.
      return copy.sort((a, b) => {
        const fit = Number(fitsVehicle(b.fits, vehicle)) - Number(fitsVehicle(a.fits, vehicle));
        if (fit !== 0) return fit;
        const seller =
          Number(b.badges?.includes("bestseller") ?? false) -
          Number(a.badges?.includes("bestseller") ?? false);
        if (seller !== 0) return seller;
        return b.rating - a.rating;
      });
  }
}

/** Counts per facet against everything *except* that facet, so options never read as zero. */
export function facetCounts(
  parts: Part[],
  filters: FilterState,
  vehicle: Vehicle | null,
): { categories: Record<string, number>; brands: Record<string, number> } {
  const byCategory = applyFilters(parts, { ...filters, categories: [], sort: "relevance" }, vehicle);
  const byBrand = applyFilters(parts, { ...filters, brands: [], sort: "relevance" }, vehicle);

  const categories: Record<string, number> = {};
  for (const p of byCategory) categories[p.category] = (categories[p.category] ?? 0) + 1;

  const brands: Record<string, number> = {};
  for (const p of byBrand) brands[p.brand] = (brands[p.brand] ?? 0) + 1;

  return { categories, brands };
}

export function activeFilterCount(filters: FilterState): number {
  return (
    filters.categories.length +
    filters.brands.length +
    (filters.maxPrice !== null ? 1 : 0) +
    (filters.fitmentOnly ? 1 : 0) +
    (filters.query.trim() ? 1 : 0)
  );
}
