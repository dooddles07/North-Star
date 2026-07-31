# North Star - Engineering Rules

Binding on humans and agents. If a rule here conflicts with a habit, the rule wins; if it conflicts
with something the repo owner says directly, they win. Last updated: 2026-07-31.

Related: [ARCHITECTURE.md](ARCHITECTURE.md) - the structure these rules protect.
[DESIGN.md](DESIGN.md) - visual rules. [SCHEMA.md](SCHEMA.md) - data rules.

---

## 1. Before you write code

```bash
npm run dev          # Next dev server on :3000
npm run build        # production build
npm run lint         # eslint (flat config, eslint.config.mjs)
npx tsc --noEmit     # typecheck
```

No test runner is configured. Verification is build + typecheck + lint + a real browser pass.

**This is Next.js 16, and it is not the Next.js in your training data.** Read the relevant guide in
`node_modules/next/dist/docs/` before writing routing, caching, or data-fetching code. Heed
deprecation notices. Consequences that bite most often:

- `params` and `searchParams` are Promises. Await them.
- Server Components are the default. `"use client"` is a decision, not a formality.
- Caching is opt-in and tag-driven. Do not assume a fetch is cached.

## 2. The invariants

Break one of these and the product stops being North Star.

1. **One active vehicle, one fitment authority.** Every surface that shows a part shows a fitment
   verdict measured against the active vehicle. Fitment is decided in `fitsVehicle()` today and in
   SQL after P0 - never re-implemented at a call site, never computed on the client.
2. **`--signal` marks one primary action per viewport.** Not decoration.
3. **`--amber` means state.** In stock, fitment confirmed. Nothing else, never interactive.
4. **Persisted state is gated.** Anything reading a Zustand store renders behind `useHydrated()`.
   Skipping it produces a hydration mismatch, which in this codebase means a wrong fitment badge on
   first paint.
5. **Demo labels stay until the real thing works.** Checkout and auth are labelled as demos in the
   UI. Remove a label in the same commit that makes it untrue, not before.
6. **Money is integer cents** in any code that touches the database. Floats do not represent money.
7. **Order lines are immutable.** A catalogue edit never rewrites history.

## 3. Code

- **Match the surrounding code.** Naming, comment density, file layout, idiom. A file that reads
  differently from its neighbours is a defect regardless of correctness.
- **Reuse before you write.** `applyFilters`, `fitsVehicle`, `relatedParts`, `formatVehicle`,
  `useHydrated`, `cn` already exist. Check `src/lib/` and `src/hooks/` first.
- **Comments: one line, one sentence**, and only where the code cannot say it. No emoji or special
  characters in comments.
- **No new dependency** unless it is genuinely unavoidable. The stack already has Motion, Lenis,
  Radix, Zustand, cmdk, vaul, sonner. A second library that does what one of those does is rejected.
  A dependency with a monthly fee also needs a row in the cost table in [PRD.md](PRD.md#7-cost-model).
- **Small, focused files.** When a file grows past what you can hold in your head, that is the signal
  it is doing two jobs. Split it along the seam, not down the middle.
- **Pure logic stays pure.** `src/lib/` holds no I/O. That is what keeps it testable and portable to
  the server.
- **A component never talks to the database.** It calls a query module in `src/db/queries/` or
  receives data as props.
- **Types over assertions.** `as` is an admission that the type is wrong somewhere upstream.

## 4. Design and motion

Full system in [DESIGN.md](DESIGN.md). The rules that get broken most:

- Import `m` from `motion/react-m`, never `motion.*`. `LazyMotion strict` will throw.
- Never add a per-component `prefers-reduced-motion` check. `MotionProvider` handles it globally.
- Use `<Reveal>` for section entrances rather than hand-rolling one.
- Use semantic tokens (`bg-card`, `text-muted-foreground`, `border-border`) in components. Reach for
  brand primitives only for brand-specific surfaces.
- No hardcoded hex, no hardcoded radius. Both come from tokens in `src/app/globals.css`.
- Mono face for anything read off a part or an invoice: SKU, spec value, price, order reference,
  year range.

Non-negotiable at merge: WCAG AA contrast, keyboard pass with visible focus, no horizontal scroll at
375 / 768 / 1024 / 1440, `prefers-reduced-motion` honoured, meaningful `alt` on every image.

## 5. Data and migrations

- Drizzle schema in `src/db/schema/`, one file per domain. Generated SQL in `drizzle/` is committed
  and reviewed as code.
- Migrations are **forward-only**. Fix a mistake with a new migration; never edit an applied one.
- A migration that changes a populated table ships its backfill in the same transaction.
- RLS policies live in migrations. Policy drift between environments is a security bug, not a config
  difference.
- The seed script is **idempotent**, keyed on `slug` / `sku`. Re-running it updates, never duplicates.
- New table? It needs an RLS policy in the same PR. A table without one is a data leak waiting for
  traffic.

## 6. Security

These are hard rules. There is no deadline that justifies breaking one.

- **No credential handling on the client.** Supabase Auth owns credentials. North Star stores no
  password, hash or reset token. While the demo session in `src/store/session.ts` still exists, do
  not extend it - it is deleted at P0.
- **No card data, ever.** No PAN, CVC, expiry or cardholder name reaches North Star servers, logs or
  the client bundle. Stripe hosted Checkout holds all of it; the app stores identifiers only.
- **Verify every webhook signature.** An unsigned or badly signed request is rejected before it is
  parsed. Webhook handlers are idempotent on `raw_event_id`.
- **`SUPABASE_SERVICE_ROLE_KEY` is server-only.** It bypasses RLS. It never appears in a client
  component, a `NEXT_PUBLIC_` variable, or a log line.
- **Authorise twice.** RLS at the database *and* an explicit check in the Server Action. One of them
  will eventually be wrong.
- **No PII in logs.** No emails, addresses, order contents or tokens. Log identifiers, not people.
- **`/admin` returns 404 to non-admins**, not 403.
- **No secrets in the repo.** Not in code, not in fixtures, not in a doc, not in a commit message.
- Validate every input server-side even when the client already did. Client validation is a courtesy,
  not a control.

## 7. Git

- Small, atomic, focused commits. One concern per commit.
- Conventional format: `type(scope): message` - `feat`, `fix`, `docs`, `refactor`, `chore`, `style`,
  `perf`, `test`.
- Never commit on `main` for feature work; branch first.
- **Do not auto-commit documentation or activity logs.** Docs are committed deliberately, by the
  repo owner's instruction.
- Never skip hooks (`--no-verify`) or bypass signing. A failing hook is a problem to fix, not to
  route around.
- User-facing changes get a `docs/CHANGELOG.md` entry under `Unreleased` in the same PR.

## 8. Documentation

- Markdown filenames are **ALL-CAPITALS** (`ARCHITECTURE.md`, `SESSION-NOTES.md`). Applies to new
  files and to any lowercase file you touch. `README.md` keeps its conventional name.
- Each doc owns its scope. Cross-link rather than repeat - a fact stated twice becomes two facts that
  disagree.
  - What and why for the product -> [PRD.md](PRD.md)
  - How it is built -> [ARCHITECTURE.md](ARCHITECTURE.md)
  - Data model -> [SCHEMA.md](SCHEMA.md)
  - Visual system -> [DESIGN.md](DESIGN.md)
  - Rules -> this file
  - What shipped, per release -> [CHANGELOG.md](CHANGELOG.md)
  - Why a decision was made during the build -> [ACTIVITY-LOG.md](ACTIVITY-LOG.md)
- Mark anything not yet built as not built. A doc that reads as if the store already takes payments
  is worse than no doc.
- Agent-facing routing lives in `AGENTS.md` and `CLAUDE.md` at the repo root; the content it routes
  to lives here in `docs/`.

## 9. PR checklist

- [ ] `npm run lint` clean
- [ ] `npx tsc --noEmit` clean
- [ ] `npm run build` succeeds
- [ ] Verified in a real browser, not just by status code - console clean at 375 and 1440
- [ ] Keyboard pass on any new interactive surface; focus visible, Escape closes overlays
- [ ] Fitment verdict present on every new part-showing surface
- [ ] Migration reviewed, RLS policy included, seed still idempotent
- [ ] No new dependency, or a justification plus a cost-table row
- [ ] `CHANGELOG.md` entry for user-facing change
- [ ] Demo labels still accurate
