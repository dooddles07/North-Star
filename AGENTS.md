<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# North Star - agent orientation

Performance auto-parts storefront built around a vehicle-fitment engine. **Today it is a demo**: no
server, no database, no API routes. Catalogue, orders and stock are static data in `src/lib/`; cart,
garage, wishlist and session are Zustand stores persisted to `localStorage`.

`docs/` specs the transition to a real store (accounts, Postgres, Stripe, admin, reviews, search) on
a zero-cost stack. **None of that is built.** Do not write code as though it is, and do not describe
it as done.

## Where the documentation lives

Full index: [docs/README.md](docs/README.md). This file only routes; it does not repeat content.

| Question | Doc |
|---|---|
| What are we building, for whom, in what order, at what cost | [docs/PRD.md](docs/PRD.md) |
| How is it built - topology, boundaries, flows, failure modes | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Data model - tables, constraints, RLS, seed mapping | [docs/SCHEMA.md](docs/SCHEMA.md) |
| Visual system - tokens, type, motion, accessibility | [docs/DESIGN.md](docs/DESIGN.md) |
| Conventions, security, PR checklist | [docs/RULES.md](docs/RULES.md) |
| What shipped, per release | [docs/CHANGELOG.md](docs/CHANGELOG.md) |
| Why a build decision was made | [docs/ACTIVITY-LOG.md](docs/ACTIVITY-LOG.md) |

Read before you act:

- Any change at all -> `docs/RULES.md` sections 1-3.
- New feature -> `docs/PRD.md` for the story, `docs/ARCHITECTURE.md` for where it belongs.
- Anything touching the database -> `docs/SCHEMA.md`.
- Anything visual -> `docs/DESIGN.md`.
- Money, auth or webhooks -> `docs/RULES.md` section 6 first.

## Commands

```bash
npm run dev          # Next dev server on :3000
npm run build        # production build
npm run lint         # eslint (flat config, eslint.config.mjs)
npx tsc --noEmit     # typecheck
```

No test runner is configured. Verification is build + typecheck + lint + a real browser pass.

## Rules you must not break

Details and rationale in `docs/RULES.md`. The short list:

1. **One active vehicle, one fitment authority.** Every surface showing a part shows a fitment
   verdict measured against it. `fitsVehicle()` in `src/lib/vehicles.ts` is the only implementation -
   never re-derive it at a call site.
2. **Gate persisted state behind `useHydrated()`.** Zustand stores differ between server and first
   client render; skipping the gate ships a wrong fitment badge on first paint.
3. **Never add credential storage or transmission.** `src/store/session.ts` is a demo session that
   discards the password by design. Do not extend it - it is deleted when real auth lands.
4. **Demo labels stay** on checkout and auth until the real thing behind them works.
5. **Motion has one authority.** Import `m` from `motion/react-m`, never `motion.*`, and never add a
   per-component `prefers-reduced-motion` check - `MotionProvider` handles it globally.
6. **`--signal` = the one primary action in a viewport. `--amber` = state only.** No hardcoded hex.
7. **Markdown filenames are ALL-CAPITALS** (`README.md` excepted).
8. **Do not auto-commit docs or activity logs.** Print the git command; let the repo owner run it.
9. **No new dependency** unless unavoidable - and anything with a monthly fee needs a row in the cost
   table in `docs/PRD.md`.
