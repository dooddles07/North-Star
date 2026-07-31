# North Star - Activity Log

## 2026-07-31 - Initial build

Greenfield auto-parts storefront. Next 16.2.12 App Router, Tailwind v4, shadcn/ui (radix base),
Motion 12.43.0, Lenis, Zustand.

### Design system - "Dark Cinematic Garage"

Generated with the `ui-ux-pro-max` skill (`--variance 8 --motion 8 --density 5`), then tuned.

- Tokens live in `src/app/globals.css` under `@theme inline`. Dark-only; `:root` is the carbon theme
  and shadcn semantic tokens are mapped onto the brand primitives.
- `--signal` (#E11D2E) is reserved for the single primary action in a viewport. `--amber` only ever
  means state (in stock / fitment confirmed). Hierarchy otherwise comes from value, not hue.
- Type: Syncopate (wordmark/hero only - too wide for anything longer), Inter (headings + UI),
  Space Mono (SKUs, specs, prices). Self-hosted via `next/font/google`.

### 21st.dev usage

Account is on the paid tier, but `API_KEY_21ST` is **not set** in the environment, so the
`npx shadcn add "https://21st.dev/r/..."` install commands fail. Components were retrieved through
the MCP `get_component` tool instead and written in by hand, re-tokenized to the North Star palette.

| Slot | Source | Outcome |
|---|---|---|
| Marquee | `ddoemonn/logo-marquee` (23537) | Adopted nearly whole - already built on `motion/react`, pauses on hover **and** focus, reduced-motion aware. Palette rebound. |
| Product card | `beratberkayg/product-card-1` (5650) | Interaction model kept (fade carousel, badge stack, wishlist, add-to-cart pending/success). Apparel affordances (colour swatches, size chips) replaced with fitment status + SKU. |
| Hero scrub | `jean.duthil13/hero-scrub` (12213) | **Rejected.** Needs GSAP plus a 300-frame image sequence - a second animation library and assets we do not have. Rebuilt the same effect on Motion's `useScroll`/`useTransform`. |

`FitmentSelect`, `FitmentCheck`, garage and the filter faceting are custom - no catalogue component
models vehicle fitment, and that is the part that makes this a parts shop rather than a generic store.

### Imagery

Unsplash IDs were probed for validity **and visually reviewed in a contact sheet** before use. Of 42
candidates, 6 that returned HTTP 200 were a cat, a portrait, candy, a beach drink and two stock
people - they would have shipped as product photography. Final pool is in `src/lib/images.ts`;
photos are grouped so the image on a listing always plausibly depicts its category.

Unsplash has almost no isolated auto-part studio photography, so listings use application
photography (the car or bay the part belongs to), which is what real parts catalogues do when a
studio shot is unavailable.

### Bugs found and fixed during verification

1. **Hydration mismatch on `prefers-reduced-motion`.** `useReducedMotion()` is `false` on the server
   and `true` on the client, so branching the returned tree on it broke hydration and left
   `useScroll`'s ref detached. Fixed with `useHydrated()` (`src/hooks/use-hydrated.ts`) - the server
   and first client render always agree, and the swap happens after hydration. Hit `HeroScrub`,
   `LogoMarquee` and `BuildStory`'s parallax range.
2. **Contrast failures.** `--steel-bright` as a text colour was 1.85:1 (used for brand names, facet
   counts, marquee meta) and small `--signal` text was 4.19:1. Moved to `--chrome-dim` (4.6:1) and
   `--signal-hot` (5.5:1) respectively.
3. **Focus ring removed on the logo** by a stray `outline-none`.
4. **24px touch target** on the clear-vehicle button - expanded via a pseudo-element.
5. **React Compiler lint** (`set-state-in-effect`, `refs`): counter now writes `textContent`
   directly, shop filters derive from the URL during render, marquee mirrors state into refs in an
   effect.
6. **Auth pages duplicated the logo** under the site header. Split into `(site)` and `(auth)` route
   groups so auth is genuinely full-bleed. URLs unchanged.
7. Hardcoded "28 SKUs" in two places; catalogue is 27. Now derived from `PARTS.length`.

### Verification

- `npx tsc --noEmit`, `npx eslint src --max-warnings=0`, `npm run build` all clean. 37 static pages,
  all 27 PDPs prerendered.
- Playwright: all 8 routes return 200 with **zero console errors** in both motion modes.
- Flow: fitment select -> garage persists -> `/shop` narrows 27 to 11 with facet recounts -> PDP
  shows "Confirmed fit" -> add to cart -> drawer totals correct -> demo sign-in -> account garage.
- No horizontal scroll at 375 / 768 / 1024 / 1440.
- Keyboard pass: skip link first, focus ring on every control.
- Contrast: all real text meets WCAG AA. The only flagged node is the footer's decorative 3.5%-opacity
  watermark, which is `aria-hidden`.

### Deliberately not built

Real payments, real authentication, live inventory, server persistence. The checkout takes no
payment details and its submit button is disabled on purpose; the sign-in validates password length
then discards it and never stores or transmits it (`src/store/session.ts`). Both surfaces say so in
the UI.

### Known issues

`npm audit` reports 12 high-severity advisories, all transitive dev dependencies inherited from the
`create-next-app` template (postcss, sharp, and the eslint/minimatch chain). Not introduced by this
work; `npm audit fix --force` would downgrade Next.js, so it was left alone.
