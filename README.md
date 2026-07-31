# North Star

A performance auto-parts storefront built around a vehicle-fitment engine: tell it what you drive
once, and every listing, filter, product badge and cart line is checked against a real fitment table
from then on.

Dark cinematic art direction, scroll-choreographed homepage, 27-SKU catalogue across six systems.

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Styling | Tailwind CSS v4 (CSS-first `@theme`) |
| Components | shadcn/ui (Radix base) + [21st.dev](https://21st.dev) |
| Motion | [Motion](https://github.com/motiondivision/motion) 12 |
| Smooth scroll | Lenis |
| State | Zustand (localStorage-persisted) |

## Running it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

```bash
npm run build   # production build
npm run lint    # eslint
npx tsc --noEmit
```

## Routes

| Route | |
|---|---|
| `/` | Scroll-choreographed landing - cinematic hero, fitment band, category bento, featured rail |
| `/shop` | Catalogue with faceted filters, fitment-only toggle, deep links (`?category=`, `?sort=`, `?fit=1`) |
| `/shop/[slug]` | Product detail - gallery, fitment check, spec table (27 prerendered) |
| `/cart`, `/checkout` | Cart page and order summary |
| `/login`, `/register` | Full-bleed split-screen auth |
| `/account` | Garage, order history, wishlist |

## Design system

"Dark Cinematic Garage". Tokens live in `src/app/globals.css` under `@theme inline`.

- Dark-only. Hierarchy comes from value, not hue.
- `--signal` (red) is reserved for the single primary action in a viewport - never decoration.
- `--amber` only ever communicates state: in stock, fitment confirmed.
- Type: Syncopate (wordmark and hero only), Inter (headings and UI), Space Mono (SKUs, specs, prices).

## Accessibility

- All text meets WCAG AA contrast, verified against rendered output rather than token values alone.
- Full keyboard pass with a skip link and a visible focus ring on every control.
- `prefers-reduced-motion` is honoured throughout - the hero renders as a static composition, the
  marquee becomes a scrollable list, parallax and counters stand down.
- No horizontal scroll at 375 / 768 / 1024 / 1440.

## This is a demo, not a store

There is no server and no database.

- **No payments.** Checkout collects no payment details and its submit button is disabled by design.
- **No authentication.** Sign-in accepts any well-formed email, checks the password for length and
  then discards it. The password is never stored, persisted or transmitted - only a display name and
  email are kept, in `localStorage`. See `src/store/session.ts`.
- Catalogue, orders and stock counts are mock data in `src/lib/`.

Both surfaces say this in the UI.

## Notes

Product imagery is application photography from Unsplash (the car or bay a part belongs to) rather
than isolated studio shots, which are not available under a permissive licence at this quality.
Every image was visually reviewed before use.

Build notes and decisions are in [`docs/ACTIVITY-LOG.md`](docs/ACTIVITY-LOG.md).
