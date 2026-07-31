# North Star - Architecture

Status: sections 1 and 2 describe **what exists**; sections 3 onward are the **target** for
[PRD.md](PRD.md) P0-P3 and are not built. Last updated: 2026-07-31.

Related: [SCHEMA.md](SCHEMA.md) - table definitions. [RULES.md](RULES.md) - the rules that keep this
architecture intact. [DESIGN.md](DESIGN.md) - the visual system these surfaces render with.

---

## 1. Where it stands today

```
Browser
  └─ Next.js 16 App Router (static + client components)
       ├─ src/lib/          static catalogue, vehicles, orders, images
       └─ src/store/        Zustand + persist -> localStorage
```

No server, no database, no API routes, no network calls except image CDNs. Every route is
statically renderable. `/shop/[slug]` prerenders all 27 SKUs through `generateStaticParams`.

State lives in four persisted Zustand stores under `north-star-*` keys: `cart` (which also owns the
drawer's `open` flag), `garage`, `wishlist`, `session`. Because persisted state differs between the
server render and the first client render, anything reading a store is gated behind `useHydrated()`
(`src/hooks/use-hydrated.ts`).

`src/store/session.ts` is a **demo session, not authentication** - it accepts any well-formed email,
validates the password for length and discards it. It is deleted at P0, not extended.

## 2. The fitment spine

One rule governs the whole system: **there is exactly one active vehicle, and every surface that
shows a part measures against it.**

Today that is `useGarage().active` plus `fitsVehicle(fits, vehicle)` in `src/lib/vehicles.ts`, used
by listings, badges, the filter rail's `fitmentOnly` toggle, relevance sorting in
`src/lib/filters.ts`, the PDP fitment check and cart lines.

After P0 the same rule holds, with the decision moved server-side. `fitsVehicle()` becomes a SQL
predicate over `part_fitment`, and a listing resolves verdicts for a whole page in one query:

```sql
select p.*, (f.part_id is not null) as fits
from parts p
left join lateral (
  select 1 as part_id from part_fitment f
  where f.part_id = p.id
    and f.model_id = :model_id
    and :year between f.year_from and f.year_to
  limit 1
) f on true
where p.status = 'published'
order by (f.part_id is not null) desc, p.rating_avg desc;
```

Consequences, and these are non-negotiable:

- **No client ever computes fitment.** The client renders a verdict it was given.
- **A part list without a fitment verdict is an incomplete API response.** Do not add an endpoint
  that returns parts but omits fitment.
- Relevance sort floats fitting parts first, then bestsellers, then rating - the ordering in
  `sortParts()` today, preserved in SQL.

## 3. Target topology

```
                      ┌────────────────────────────────┐
   Browser ───────────│  Vercel - Next.js 16           │
                      │  Server Components + Actions   │
                      │  Route Handlers (webhooks)     │
                      └──────┬─────────────┬───────────┘
                             │             │
                 ┌───────────▼───┐   ┌─────▼──────────┐
                 │  Supabase     │   │  Stripe        │
                 │  Postgres     │   │  Checkout +    │
                 │  Auth         │   │  webhooks      │
                 │  Storage      │   └────────────────┘
                 └───────┬───────┘
                         │
                   ┌─────▼──────┐
                   │  Resend    │  transactional email
                   └────────────┘
```

Chosen because every box has a free tier that carries v1 at **$0 fixed cost**, and none of them
locks the data in: Drizzle keeps the SQL portable, so Supabase Postgres can be swapped for Neon or
RDS without rewriting the application. Cost table and upgrade triggers live in
[PRD.md](PRD.md#7-cost-model).

## 4. Boundaries

| Layer | Location | Rule |
|---|---|---|
| Route segments | `src/app/(site)`, `src/app/(auth)`, `src/app/(admin)` | Server Components by default. `(site)` carries header/footer/cart chrome; `(auth)` deliberately opts out; `(admin)` gets its own shell. |
| Data access | `src/db/queries/*.ts` | The **only** place Drizzle is imported. Returns domain types, never raw rows to a component. |
| Mutations | Server Actions in `src/app/**/actions.ts` | Validate input, check authorisation, call a query module, revalidate. No business logic in a component. |
| Webhooks | `src/app/api/webhooks/stripe/route.ts` | Route Handler. Signature-verified, idempotent, service role. |
| Domain logic | `src/lib/*` | Pure functions, no I/O. `applyFilters` and the fitment predicate keep this shape so they stay testable. |
| Client state | `src/store/*` | Shrinks to UI-only state (drawer open, filter draft). Cart, garage and wishlist move to the server. |

The load-bearing part: **a React component never talks to the database.** It calls a query module or
receives data as props. That is what keeps files small enough to reason about and swappable when the
backing store changes.

## 5. Flows

### 5.1 Browse with fitment

1. `/shop` Server Component reads search params (`?category=`, `?sort=`, `?fit=1`) and the active
   vehicle from the session.
2. One query returns the page of parts **with a fitment verdict per row** (section 2).
3. Client `ShopBrowser` renders and owns only interaction state - facet drafts, drawer open.
4. Facet counts come from the same query via `count(*) over (partition by ...)`, preserving today's
   rule that a facet is counted against every filter *except itself*, so options never read as zero.

### 5.2 Add to cart

1. Server Action validates the part is published and in stock.
2. Upserts a `cart_lines` row against the caller's cart (`user_id`, or `guest_token` cookie when
   signed out), recording `added_for_vehicle_id`.
3. Revalidates the cart tag. The drawer opens from client state - no round trip for the animation.

Cart lines hold no price. Price is read live from `parts`, so a cart left open for a week cannot
carry a stale price into checkout.

### 5.3 Checkout and payment

```
buyer -> Server Action "createCheckoutSession"
           ├─ re-read cart lines, re-price from parts
           ├─ verify stock for every line
           ├─ insert payments row (status = pending, session_id)
           └─ Stripe Checkout Session -> redirect

Stripe -> POST /api/webhooks/stripe   (checkout.session.completed)
           ├─ verify signature                       <- reject unsigned, always
           ├─ insert payments.raw_event_id           <- unique: duplicate delivery dies here
           └─ transaction:
                ├─ create order + order_lines (snapshot of name, sku, price, image)
                ├─ stock_ledger row per line, decrement parts.stock_on_hand
                ├─ clear cart
                └─ enqueue receipt email (Resend)
```

Rules this flow enforces:

- **No card data touches North Star.** Stripe hosted Checkout collects it. The app stores
  identifiers only - see [SCHEMA.md](SCHEMA.md#7-orders-payments-stock).
- **The order is created by the webhook, not by the redirect.** A buyer who closes the tab after
  paying still gets their order.
- **Idempotent.** `payments.raw_event_id` is unique; a replayed webhook is a no-op.
- **Oversell impossible.** Stock decrement runs under `select ... for update` on the part row, and
  the `stock_on_hand >= 0` check constraint aborts rather than going negative.
- Order lines are a snapshot. Renaming or archiving a part later never rewrites history.

### 5.4 Admin publish

1. Admin edits a draft part in `(admin)`; role checked server-side against `admin_roles`.
2. Server Action writes the change plus an `audit_log` row in one transaction.
3. On publish: `revalidateTag('part:' + slug)` and `revalidateTag('catalogue')`, then refresh the
   `search_documents` materialised view.
4. Fitment edits collapse overlapping year ranges before write.

### 5.5 Review submission

1. Buyer submits; the action requires a matching `order_lines` row for that part and account -
   verified purchase is a database fact, not a checkbox.
2. Row lands as `pending`. Nothing is visible publicly before approval.
3. On approval a trigger updates `parts.rating_avg` and `rating_count`, and the PDP tag is
   revalidated.

## 6. Rendering and caching

| Surface | Strategy |
|---|---|
| Home, category pages | Static, `revalidateTag('catalogue')` on publish |
| `/shop/[slug]` | Static per SKU (as today), tagged `part:<slug>`; fitment verdict streams in a Suspense boundary so the shell stays cacheable |
| `/shop` listing | Dynamic - depends on search params and active vehicle |
| Cart, checkout, account, admin | Dynamic, never cached, `no-store` |
| Images | `next/image`; hosts allowlisted in `next.config.ts`. Supabase Storage is added to `remotePatterns` when admin uploads land. |

The fitment verdict is deliberately **outside** the cached shell. Caching a page per vehicle would
multiply the cache by every make/model/year combination in `vehicle_models`.

## 7. Auth and sessions

- Supabase Auth owns credentials, email confirmation, OAuth and password reset. North Star stores no
  password, ever.
- Session travels as an httpOnly cookie; every Server Component and Action reads the user from it.
- Authorisation is enforced twice: RLS at the database, and an explicit check in the Server Action.
  Belt and braces - one of them will eventually be wrong.
- `/admin` is gated on `admin_roles`. A non-admin gets **404, not 403** - the existence of the route
  is not information a stranger needs.

## 8. Environments and secrets

| Variable | Where it runs | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | client + server | Safe to ship; RLS is what protects the data |
| `SUPABASE_SERVICE_ROLE_KEY` | server only | Bypasses RLS. Never in a client component, never logged |
| `DATABASE_URL` | server only | Drizzle + migrations |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | server only | Webhook secret is required, not optional |
| `RESEND_API_KEY` | server only | |

Three environments: local (Supabase CLI + Stripe CLI listener), preview (per-PR Vercel deploy against
a branch database), production. Test keys in local and preview; live keys only in production.

## 9. Failure modes

| Failure | Behaviour |
|---|---|
| Stripe webhook delayed | Buyer sees "payment received, order confirming". A reconciliation job polls pending `payments` older than 15 min and closes the gap. |
| Webhook delivered twice | Unique `raw_event_id` rejects the second. One order. |
| Payment succeeds, DB write fails | Payment row exists without an order; reconciliation job retries; alert fires. Money taken is always traceable to a `session_id`. |
| Two buyers, last unit | Row lock plus check constraint - one succeeds, the other gets an out-of-stock error before payment. |
| Supabase free tier pauses after 7 days idle | Known limitation of the free plan. Uptime monitor pings daily; going live means going paid. |
| Email provider down | Order still completes. Receipt is queued and retried; the order page is the source of truth, not the email. |
| Image host unreachable | `next/image` falls back to the placeholder; the listing still renders name, price, SKU and fitment. |

## 10. Migration path

Ordered, each step shippable on its own:

1. **Schema first.** Drizzle schema, migrations and RLS policies. Nothing user-facing changes.
2. **Seed.** Idempotent script ports `VEHICLE_TREE`, `CATEGORIES`, `SEEDS` and their fitment into
   Postgres - mapping table in [SCHEMA.md](SCHEMA.md#11-seed-static-data-to-database). `DEMO_ORDERS`
   is not migrated. Verify: 27 parts, 6 categories, 3 brands, 8 makes, fitment rows matching `fits[]`.
3. **Read path.** Query modules replace `src/lib/catalog.ts` imports surface by surface. `PARTS` stays
   until the last consumer moves, so the app never breaks mid-migration.
4. **Auth.** Supabase Auth replaces `src/store/session.ts`; the demo store is **deleted** and the
   demo labels come off the auth screens.
5. **Garage.** Server-backed, with a one-time merge of the `north-star-garage` localStorage payload
   on first sign-in.
6. **Cart.** Server cart; `north-star-cart` merges in on sign-in, then the store drops to UI state.
7. **Checkout.** Stripe Checkout, webhook, orders. The disabled submit button becomes real, and the
   checkout demo label comes off in the same commit.
8. **P1-P3** on top: admin, reviews, search.

Rule for the whole migration: **the demo labels stay in the UI until the real thing behind them
works.** Removing a label early is a lie to the user; leaving it late is only untidy.
