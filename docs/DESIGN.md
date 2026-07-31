# North Star - Design System

"Dark Cinematic Garage". Sections 1-7 describe **what is implemented** in
`src/app/globals.css` and `src/components/`. Section 8 extends the system to surfaces that do not
exist yet ([PRD.md](PRD.md) P0-P3). Last updated: 2026-07-31.

Related: [RULES.md](RULES.md) - how to work in this codebase. [ARCHITECTURE.md](ARCHITECTURE.md) -
where these surfaces live.

---

## 1. Principles

1. **Hierarchy comes from value, not hue.** Nearly the whole interface is built from five greys.
   Colour is spent, not decorated with.
2. **One primary action per viewport.** `--signal` marks it. If two things on screen are red, one of
   them is wrong.
3. **Colour that means something.** `--amber` communicates state - in stock, fitment confirmed - and
   nothing else. A reader must be able to trust that.
4. **The part is the hero.** Photography and specification carry the page; chrome recedes.
5. **Motion serves comprehension.** It reveals structure and confirms action. It never delays the
   user or performs for its own sake.
6. **Accessibility is a constraint, not a phase.** WCAG AA contrast, a full keyboard pass and a
   visible focus ring are conditions of merge.

## 2. Colour

Tokens are defined once in `src/app/globals.css` - brand primitives under `:root`, exposed to
Tailwind v4 through `@theme inline`. There is no `tailwind.config`. Dark-only; `color-scheme: dark`.

| Token | Value | Use |
|---|---|---|
| `--carbon` | `#08090b` | Page background. The floor of the whole system. |
| `--surface` | `#101216` | Cards, panels, raised sections |
| `--surface-raised` | `#181b21` | Popovers, dropdowns, inputs, secondary buttons |
| `--steel` | `#2a2f38` | Borders, dividers, disabled fills |
| `--steel-bright` | `#3b424e` | Hover borders, active dividers |
| `--chrome` | `#e7eaee` | Primary text |
| `--chrome-dim` | `#9ba3af` | Secondary text, labels, muted copy |
| `--signal` | `#e11d2e` | The one primary action. Focus ring. Selection. |
| `--signal-hot` | `#ff3347` | Signal hover / active only |
| `--amber` | `#f5b301` | State only: in stock, fitment confirmed |

shadcn's semantic layer maps onto these (`--primary` -> `--signal`, `--card` -> `--surface`,
`--border` -> `--steel`, `--ring` -> `--signal`). **Use the semantic token in components** and let
the mapping do the work; reach for a brand primitive only for brand-specific surfaces.

Rules:

- Never introduce a hue outside this table. A new colour needs a reason that survives review.
- `--signal` on a background is reserved for the primary button. Red text on carbon for anything
  other than an error fails the "one primary action" rule.
- `--amber` never appears on an interactive control. It is a status colour; making it clickable
  teaches the user the wrong thing.
- `--destructive` (`#ff4d4d`) is for genuinely destructive confirmation, not for form errors.

Contrast, verified against rendered output rather than token values alone:

| Pair | Ratio | Verdict |
|---|---|---|
| `chrome` on `carbon` | 16.51:1 | AAA |
| `chrome` on `surface` | 15.54:1 | AAA |
| `amber` on `carbon` | 10.75:1 | AAA |
| `chrome-dim` on `carbon` | 7.83:1 | AAA |
| `chrome-dim` on `surface` | 7.37:1 | AAA |
| `chrome-dim` on `surface-raised` | 6.78:1 | AAA |
| `white` on `signal` | 4.75:1 | AA |

Anything below 4.5:1 for body text or 3:1 for large text and UI boundaries does not ship.

Two measured limits worth knowing before you reach for a token:

- `--steel` on `--carbon` is **1.48:1**. It is a decorative divider, not a perceivable boundary. Any
  control whose shape is its only affordance needs `--steel-bright`, a surface change, or a label -
  a `--steel` hairline alone does not satisfy the 3:1 UI-boundary rule.
- `--signal` **text** on `--carbon` is **4.19:1** - under AA for body copy. `--signal` is a
  background for white text, or a focus ring. It is not a text colour.

## 3. Type

Three faces, three jobs. Loaded through `next/font/google` in `src/lib/fonts.ts` and exposed as
`--font-display`, `--font-sans`, `--font-mono`.

| Face | Token | Job | Never |
|---|---|---|---|
| **Syncopate** | `font-display` | Wordmark, hero statements | Any run longer than a few words - it is too wide to read |
| **Inter** | `font-sans` | Every heading, all UI, body copy | Numbers that should align in a column |
| **Space Mono** | `font-mono` | SKUs, part numbers, specs, prices, fitment codes | Prose |

The mono rule is the identity of the product: **anything a person would read off a part or an
invoice is monospaced.** Prices, SKUs, spec values, order references, year ranges.

Scale (Tailwind classes, tracking applied per use, not baked into the face):

| Role | Size / tracking |
|---|---|
| Hero | `text-6xl`-`text-8xl`, `tracking-tight`, display face |
| Section heading | `text-3xl`-`text-4xl`, `tracking-tight` |
| Card title | `text-base`-`text-lg`, `font-medium` |
| Body | `text-sm`-`text-base`, `leading-relaxed` |
| Spec / label | `text-xs`, `tracking-widest`, `uppercase`, mono, `--chrome-dim` |

## 4. Space, radius, elevation

- Spacing follows Tailwind's 4px scale. Section rhythm is `py-24` desktop, `py-16` mobile.
- Page gutters: `px-4` / `sm:px-6` / `lg:px-10`, content capped at `max-w-[1600px]`.
- `--radius: 0.25rem`. Deliberately tight - this is equipment, not a consumer app. Derived steps
  (`--radius-sm` through `--radius-4xl`) are computed from it; do not hardcode a radius.
- **Elevation is value, not shadow.** A raised element gets a lighter surface and a `--steel` border.
  Drop shadows are reserved for genuinely floating layers (popover, drawer, dialog).

## 5. Motion

One authority: `MotionProvider` (`src/components/providers/motion-provider.tsx`) sets
`MotionConfig reducedMotion="user"` and `LazyMotion strict` with `domAnimation`.

That produces three standing rules:

1. Import `m` from `motion/react-m`, never `motion.*`. `strict` mode will throw otherwise, and the
   bundle stays small.
2. **Do not write per-component reduced-motion checks.** `reducedMotion="user"` already neutralises
   transform and layout animation. A manual check is duplicated logic that will drift.
3. Section entrances use `<Reveal>` (`src/components/motion/reveal.tsx`) - `once: true`,
   `margin: -80px`. Do not hand-roll an entrance animation.

Timing: default `0.5s` with `--ease-out-expo` (`cubic-bezier(0.16, 1, 0.3, 1)`). Micro-interactions
`0.15-0.2s`, entrances `0.6s`, hero scrub tied to scroll progress. `--ease-in-out-quint` for
symmetric motion (open/close).

`SmoothScroll` wires Lenis globally. Under `prefers-reduced-motion` the hero renders as a static
composition, the marquee becomes a scrollable list, and parallax and counters stand down.

## 6. Components

Base layer is shadcn/ui in the `radix-nova` style (`components.json`), aliased to
`@/components/ui`. Rules for working with it:

- Retokenise on adoption. A component arrives with its own palette; it does not stay that way.
- Extend through `cva` variants, not one-off class strings at the call site.
- Icons are `lucide-react` at `size-4` inline / `size-5` standalone, `currentColor` always.
- One focus treatment site-wide: `:focus-visible` gives a 2px `--signal` outline at 2px offset. It is
  styled, never removed.

Domain components that carry the product's meaning - and therefore change carefully:

| Component | Responsibility |
|---|---|
| `FitmentSelect` | Year / make / model cascade. Options come from the vehicle data, never free text. |
| `FitmentCheck` | The PDP verdict. Three states only: fits, does not fit, no vehicle chosen. |
| `ActiveVehicle` | The persistent reminder of what everything is measured against. |
| `ProductCard` | Image, brand, name, mono SKU, price, fitment status, wishlist, add-to-cart. |
| `FilterRail` | Facets with counts; the fitment-only toggle is the first control, not a buried one. |
| `BuyBox` | Price, stock state (amber), quantity, the one `--signal` button on the page. |

## 7. Accessibility bar

Conditions of merge, not aspirations:

- WCAG AA contrast on all text and UI boundaries.
- Full keyboard pass: skip link, logical tab order, visible focus on every control, Escape closes
  every overlay, focus returns to the trigger.
- No horizontal scroll at 375 / 768 / 1024 / 1440.
- `prefers-reduced-motion` honoured throughout.
- Every image has meaningful `alt`; decorative images are `alt=""`.
- Status changes (added to cart, fitment result) are announced - `sonner` toasts plus `aria-live`
  where the toast is not the only signal.
- Form errors are tied to inputs with `aria-describedby`, never conveyed by colour alone.

## 8. New surfaces

Not built. These extend the system for [PRD.md](PRD.md) P0-P3 without adding new primitives.

### 8.1 Checkout and order status (P0)

- One `--signal` button per step. The step's primary action is the only red on screen.
- Order reference, line prices and totals in mono. Totals right-aligned, tabular figures.
- Status track (processing / in transit / delivered): completed steps `--chrome`, current step
  `--amber`, upcoming `--chrome-dim`. Status is never conveyed by colour alone - each step is
  labelled.
- Every line keeps its fitment badge. The promise holds all the way to the receipt.
- Payment errors use `--destructive` text plus an icon and explicit recovery copy. The cart is never
  cleared by a failed payment.

### 8.2 Auth (P0)

Keeps the existing full-bleed split-screen in `(auth)`. Password rules stated **before** the field,
not as an error after. The demo banner is removed in the same commit that makes auth real - not
before.

### 8.3 Admin (P1)

A different mode of the same system, not a second design language.

- Density up: `text-sm` base, tighter row height, more per screen. This is a work tool.
- `--surface` table rows on `--carbon`, `--steel` hairline dividers, sticky header.
- Status pills: draft `--chrome-dim` on `--surface-raised`; published `--amber`; archived outlined.
- `--signal` reserved for the single destructive-or-primary action in a dialog. Bulk actions are
  neutral until confirmed.
- Forms: labels above inputs, mono for SKU / price / year fields, inline validation on blur.
- Fitment editor is the most important admin screen. Year ranges render as mono `2015-2021` chips,
  overlaps flagged visually before save.
- No motion beyond 150ms state transitions. Animation in a tool used all day is friction.

### 8.4 Reviews and Q&A (P2)

- Stars are `--amber` (state), never `--signal`. Empty stars are `--steel`.
- "Verified purchase" is a mono uppercase micro-label, `--amber` - it is a fact from the order table,
  and it is allowed to look like one.
- The reviewer's vehicle sits directly under their name in mono. Readers filter reviews to their own
  car; that filter is the second control after sort.
- Moderation states are admin-only and never leak into public markup.
- Review body respects `prefers-reduced-motion` on expand/collapse; long bodies clamp to 6 lines with
  an explicit control, not a hover reveal.

### 8.5 Search and recommendations (P3)

- The existing `cmdk` command palette is the search surface. One box, no advanced-search page.
- Results show image, name, mono SKU, price and fitment verdict. A result without a verdict is an
  incomplete result.
- With an active vehicle, fitting results are grouped under a "Fits your 2022 Subaru WRX" heading,
  non-fitting below a divider - never silently hidden.
- Empty state offers the fitment select rather than an apology. The recovery from "no results" is
  usually a vehicle, not a different word.
- Recommendation rails reuse `ProductCard` unchanged. A rail is a layout, not a new component.
