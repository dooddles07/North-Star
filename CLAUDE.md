# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev          # Next dev server on :3000
npm run build        # production build
npm run lint         # eslint (flat config, eslint.config.mjs)
npx tsc --noEmit     # typecheck
```

No test runner is configured.

## What this is

Demo storefront for performance auto parts. **No server, no database, no API routes.** Catalogue,
orders and stock are static data in `src/lib/`; all mutable state is Zustand persisted to
`localStorage`. Checkout collects no payment details and its submit is disabled by design. Auth is
a fake session (`src/store/session.ts`) that accepts any well-formed email and discards the password
- never add credential storage or transmission there. Both surfaces are labelled as demos in the UI;
keep those labels.

## Architecture

**Fitment engine is the spine.** `src/lib/vehicles.ts` owns `VEHICLE_TREE` (make -> model -> year
range) and `fitsVehicle(fits, vehicle)`. `useGarage().active` is the single vehicle every fitment
check in the app measures against. Any new surface showing a part should consult it - listings,
badges, filters and cart lines all do.

- `src/lib/catalog.ts` - `CATEGORIES`, `Part` type, `SEEDS` -> derived `PARTS`; each part carries
  `fits: FitmentRef[]`. Also `getPart`, `relatedParts`, `categoryLabel`.
- `src/lib/filters.ts` - `FilterState` + `applyFilters` (pure; takes parts, filters, vehicle).
  `fitmentOnly` and relevance sorting both depend on the active vehicle.
- `src/lib/images.ts` - curated Unsplash IDs keyed by `PhotoKey`. IDs were visually verified; do not
  invent new ones. Remote hosts are allowlisted in `next.config.ts`.

**Stores** (`src/store/`, all `"use client"`, all `persist`ed under `north-star-*` keys):
`cart` (also owns drawer `open`), `garage`, `wishlist`, `session`.

**Hydration:** persisted stores differ between server and first client render. Gate anything that
reads them with `useHydrated()` (`src/hooks/use-hydrated.ts`).

**Routing:** `src/app/(site)/` gets header/footer/cart-drawer chrome from its layout; `(auth)/`
deliberately opts out. `/shop` is a Server Component wrapping client `ShopBrowser` in `Suspense`
(it reads search params: `?category=`, `?sort=`, `?fit=1`). `/shop/[slug]` prerenders all SKUs via
`generateStaticParams`; `params` is a Promise and must be awaited.

**Motion:** one authority - `MotionProvider` sets `MotionConfig reducedMotion="user"` plus
`LazyMotion strict`. So: import `m` from `motion/react-m` (not `motion.*`), and do **not** add
per-component reduced-motion checks. `SmoothScroll` wires Lenis globally. Section entrances use
`<Reveal>`.

## Design system

Dark-only "Dark Cinematic Garage". Tokens live in `src/app/globals.css` under `@theme inline`
(Tailwind v4, CSS-first - there is no tailwind.config).

- Hierarchy comes from value, not hue. Brand primitives: `carbon`, `surface`, `surface-raised`,
  `steel`, `chrome`, `signal`, `amber`; shadcn semantic tokens map onto them.
- `--signal` (red) = the single primary action in a viewport, never decoration.
- `--amber` = state only (in stock, fitment confirmed).
- Type: `font-display` Syncopate (wordmark/hero only), `font-sans` Inter (headings + UI),
  `font-mono` Space Mono (SKUs, specs, prices).

shadcn/ui is configured with the `radix-nova` style and aliases in `components.json`.

## Constraints to preserve

- WCAG AA contrast, keyboard pass with visible focus ring, no horizontal scroll at 375/768/1024/1440.
- `prefers-reduced-motion` honoured throughout (hero becomes static, marquee becomes a scrollable list).
- Build notes and decisions go in `docs/ACTIVITY-LOG.md`.
