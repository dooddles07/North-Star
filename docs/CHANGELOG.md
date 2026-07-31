# Changelog

All notable changes to North Star, newest first. Format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

**Scope of this file:** what shipped, in user-facing terms, per release. *Why* a decision was made
during the build belongs in [ACTIVITY-LOG.md](ACTIVITY-LOG.md). The two never repeat each other.

Categories: `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`.

---

## [Unreleased]

Roadmap from [PRD.md](PRD.md). Nothing here is built.

### P0 - Core commerce (target: 1.0.0)
- Real accounts: email + password and OAuth, email confirmation, password reset.
- Server-backed garage; vehicles follow the account across devices.
- Catalogue served from Postgres; fitment resolved server-side from `part_fitment`.
- Server cart, with the signed-out `localStorage` cart merging in on sign-in.
- Stripe hosted Checkout; orders created from verified webhooks; receipt email.
- Append-only stock ledger - oversell structurally impossible.
- **Removed:** the demo session store and the demo labels on checkout and auth.

### P1 - Admin CMS (target: 1.1.0)
- `/admin` with role-gated part, fitment, image, stock and order-status management.
- Audit log on every admin mutation.

### P2 - Reviews and Q&A (target: 1.2.0)
- Verified-purchase reviews carrying the reviewer's vehicle, with a moderation queue.
- Public questions and answers on a part.

### P3 - Search and recommendations (target: 1.3.0)
- Postgres full-text search with trigram typo tolerance, ranked fitment-first.
- "Fits your car" and "bought together" rails; recently viewed.

---

## [0.1.0] - 2026-07-31

First build. A complete storefront front end with **no server, no database and no payments** - see
the demo notice in [README](../README.md#this-is-a-demo-not-a-store).

### Added

**Fitment engine**
- Vehicle tree of 8 makes and their models with supported model-year ranges.
- `fitsVehicle()` match on make, model and inclusive year range - the single authority every fitment
  check in the app measures against.
- Garage: save vehicles, pick one active vehicle, persisted to `localStorage`.
- Year / make / model cascading select, reused across the homepage band, shop rail and product page.

**Catalogue**
- 27 SKUs across 6 categories (brakes, suspension, engine, wheels, exhaust, electrical) and 3 brands,
  each with specs, badges, stock, rating and fitment rows.
- `/shop` with faceted filters (category, brand, max price), a fitment-only toggle, five sort orders
  and deep-linkable state (`?category=`, `?sort=`, `?fit=1`).
- Facet counts computed against every filter except their own, so an option never reads as zero.
- Relevance sort floats parts that fit the active vehicle, then bestsellers, then rating.
- `/shop/[slug]` product pages, all 27 prerendered - gallery, fitment verdict, spec table, related
  parts.

**Storefront**
- Scroll-choreographed homepage: cinematic hero, fitment band, category bento, featured rail, drop
  marquee, build story, trust row.
- Cart drawer and `/cart` page; `/checkout` with an order summary and a deliberately disabled submit.
- `/login` and `/register` full-bleed split-screen auth.
- `/account` with garage, seeded order history and wishlist.
- Command palette search (`cmdk`) over the catalogue.

**Design system**
- "Dark Cinematic Garage": dark-only tokens in `src/app/globals.css` under Tailwind v4
  `@theme inline`, with shadcn's semantic layer mapped onto brand primitives.
- `--signal` reserved for the one primary action in a viewport; `--amber` reserved for state.
- Syncopate / Inter / Space Mono, each with a defined job.
- Single motion authority - `MotionConfig reducedMotion="user"` plus `LazyMotion strict`; Lenis
  smooth scroll; `<Reveal>` section entrances.

**Accessibility**
- WCAG AA contrast verified against rendered output.
- Skip link, full keyboard pass, one site-wide focus treatment that is styled but never removed.
- `prefers-reduced-motion` honoured throughout: static hero, marquee becomes a scrollable list,
  parallax and counters stand down.
- No horizontal scroll at 375 / 768 / 1024 / 1440.

**Project**
- Next.js 16 App Router on Turbopack, React 19, Tailwind v4, shadcn/ui (`radix-nova`), Motion 12,
  Zustand 5.
- `CLAUDE.md` codebase guide and `AGENTS.md` agent rules.

### Security

- Checkout collects no payment details and cannot submit - there is nothing to submit to.
- Sign-in is a demo session: any well-formed email is accepted, the password is checked for length
  and then discarded. It is never stored, persisted or transmitted. Only a display name and email
  are kept, in `localStorage`.
- Both surfaces are labelled as demos in the UI.

### Known limitations

- No server, database or API routes. Catalogue, orders and stock are static data.
- All state is `localStorage` - it does not survive a cleared browser or follow a user to another
  device.
- Product imagery is licensed application photography from Unsplash rather than studio shots of the
  actual parts.

Version tags are not cut yet; 0.1.0 above corresponds to commits `9561bc9`, `5234b1a` and `e29ded5`
on `main`. Tag `v0.1.0` and these links resolve:

[Unreleased]: https://github.com/dooddles07/North-Star/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/dooddles07/North-Star/releases/tag/v0.1.0
