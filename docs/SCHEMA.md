# North Star - Data Schema

Status: **draft**, not implemented. Postgres 15+ (Supabase free tier), accessed through Drizzle ORM.
Last updated: 2026-07-31.

> Today there is no database. This document is the target model for
> [PRD.md](PRD.md) P0-P3. Section 11 maps the existing static data in `src/lib/` onto these tables.
> DDL below is grouped by domain for reading, not ordered for execution - the generated migrations
> resolve dependency order.

Related: [ARCHITECTURE.md](ARCHITECTURE.md) - flows that use these tables. [RULES.md](RULES.md) -
migration and security rules.

---

## 1. Conventions

| Rule | Detail |
|---|---|
| Keys | `uuid` primary keys, `gen_random_uuid()` default. Exception: lookup tables keyed by a stable `slug`. |
| Money | `integer` **minor units** (cents). Never `float`. A price of $1,189.00 is `118900`. |
| Time | `timestamptz`, UTC. `created_at` on every table, `updated_at` where rows mutate. |
| Naming | `snake_case` tables and columns, plural table names, `<table>_id` foreign keys. |
| Deletes | Soft delete (`archived_at`) on anything a buyer may have referenced. Hard delete only on drafts. |
| Enums | Postgres enums for closed sets that appear in application logic; `text` + check constraint for sets an admin edits. |
| Ownership | Every user-scoped table has `user_id` and an RLS policy. RLS is on by default; a table without a policy is a bug. |

## 2. Entity map

```
auth.users (Supabase)
  └─ profiles ──┬─ garage_vehicles ─→ vehicle_models
                ├─ carts ─→ cart_lines ─→ parts
                ├─ orders ─→ order_lines (snapshot)
                │      └─ payments
                ├─ reviews ─→ review_votes
                ├─ questions ─→ answers
                ├─ wishlist_items ─→ parts
                └─ admin_roles

vehicle_makes ─→ vehicle_models ─┬─→ part_fitment ←─ parts
                                 └─→ garage_vehicles

categories ─→ parts ←─ brands
                ├─ part_images
                ├─ part_specs
                ├─ part_badges
                ├─ stock_ledger
                └─ search_documents
```

### 2.1 Coverage

Every table exists because a story needs it. No table without a caller; no story without storage.

| Table | Phase | Driven by |
|---|---|---|
| `profiles`, `admin_roles` | P0 / P1 | PRD P0-1, P1-1; ARCHITECTURE 7 (auth) |
| `vehicle_makes`, `vehicle_models` | P0 | PRD P0-4; ARCHITECTURE 2 (fitment spine) |
| `garage_vehicles` | P0 | PRD P0-2; ARCHITECTURE 10 step 5 (garage migration) |
| `part_fitment` | P0 | PRD P0-4; ARCHITECTURE 2 |
| `categories`, `brands`, `parts` | P0 | PRD P0-3; ARCHITECTURE 5.1 (browse) |
| `part_images`, `part_specs`, `part_badges` | P0 / P1 | PRD P0-3, P1-2, P1-4 |
| `carts`, `cart_lines` | P0 | PRD P0-5; ARCHITECTURE 5.2 (add to cart) |
| `orders`, `order_lines` | P0 | PRD P0-7, P0-9; ARCHITECTURE 5.3 |
| `payments` | P0 | PRD P0-6; ARCHITECTURE 5.3 (webhook idempotency) |
| `stock_ledger` | P0 | PRD P0-8; ARCHITECTURE 9 (last-unit race) |
| `audit_log` | P1 | PRD P1-2, P1-6; ARCHITECTURE 5.4 (admin publish) |
| `reviews`, `review_votes` | P2 | PRD P2-1 to P2-3; ARCHITECTURE 5.5 |
| `questions`, `answers` | P2 | PRD P2-4, P2-5 |
| `wishlist_items` | P0 | Carried over from the demo wishlist store |
| `recently_viewed` | P3 | PRD P3-4 |
| `search_documents` | P3 | PRD P3-1, P3-2; ARCHITECTURE 5.4 (view refresh) |

## 3. Identity and profile

Supabase Auth owns `auth.users` (credentials, email confirmation, OAuth, password reset). North Star
never stores a password - see [RULES.md](RULES.md#6-security).

```sql
create table profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text not null,
  email         text not null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create type admin_role as enum ('admin', 'catalogue', 'support');

create table admin_roles (
  user_id     uuid not null references profiles(id) on delete cascade,
  role        admin_role not null,
  granted_by  uuid references profiles(id),
  created_at  timestamptz not null default now(),
  primary key (user_id, role)
);
```

`admin_roles` is the only gate on `/admin`. It is checked server-side on every request, never
inferred from a client claim.

## 4. Vehicles and fitment

The spine. `vehicle_makes` / `vehicle_models` replace `VEHICLE_TREE` in `src/lib/vehicles.ts`;
`part_fitment` replaces the `fits: FitmentRef[]` array on each part.

```sql
create table vehicle_makes (
  slug        text primary key,          -- 'subaru'
  name        text not null,             -- 'Subaru'
  created_at  timestamptz not null default now()
);

create table vehicle_models (
  id          uuid primary key default gen_random_uuid(),
  make_slug   text not null references vehicle_makes(slug) on delete cascade,
  slug        text not null,             -- 'wrx-sti'
  name        text not null,             -- 'WRX STI'
  year_from   smallint not null,
  year_to     smallint not null,
  created_at  timestamptz not null default now(),
  unique (make_slug, slug),
  check (year_to >= year_from)
);

create table garage_vehicles (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  model_id    uuid not null references vehicle_models(id),
  year        smallint not null,
  nickname    text,
  is_active   boolean not null default false,
  created_at  timestamptz not null default now(),
  unique (user_id, model_id, year)
);

-- At most one active vehicle per account.
create unique index garage_one_active
  on garage_vehicles (user_id) where is_active;

create table part_fitment (
  id          uuid primary key default gen_random_uuid(),
  part_id     uuid not null references parts(id) on delete cascade,
  model_id    uuid not null references vehicle_models(id) on delete cascade,
  year_from   smallint not null,
  year_to     smallint not null,
  note        text,                      -- 'requires spacer on pre-facelift'
  created_at  timestamptz not null default now(),
  check (year_to >= year_from),
  unique (part_id, model_id, year_from, year_to)
);

create index part_fitment_lookup on part_fitment (model_id, year_from, year_to);
create index part_fitment_by_part on part_fitment (part_id);
```

**The fitment predicate.** This is the SQL form of `fitsVehicle()` in `src/lib/vehicles.ts`, and the
one place fitment is decided:

```sql
-- Does part :part_id fit model :model_id in year :year?
select exists (
  select 1 from part_fitment f
  where f.part_id = :part_id
    and f.model_id = :model_id
    and :year between f.year_from and f.year_to
);
```

Applied across a listing, it becomes a lateral join that returns a verdict per part in one query -
see [ARCHITECTURE.md](ARCHITECTURE.md#2-the-fitment-spine).

**Invariant:** overlapping ranges for the same `(part_id, model_id)` are collapsed on write. Two
rows covering 2015-2019 and 2018-2022 become one covering 2015-2022.

## 5. Catalogue

```sql
create table categories (
  slug        text primary key,          -- 'brakes'
  name        text not null,
  blurb       text not null,
  sort_order  smallint not null default 0
);

create table brands (
  slug        text primary key,
  name        text not null,
  logo_url    text
);

create type part_status as enum ('draft', 'published', 'archived');

create table parts (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique,
  sku            text not null unique,   -- 'NS-BRK-3550'
  name           text not null,
  brand_slug     text not null references brands(slug),
  category_slug  text not null references categories(slug),
  price_cents    integer not null check (price_cents > 0),
  compare_at_cents integer check (compare_at_cents > price_cents),
  blurb          text not null,
  status         part_status not null default 'draft',
  rating_avg     numeric(2,1) not null default 0,   -- maintained, not computed per read
  rating_count   integer not null default 0,
  stock_on_hand  integer not null default 0 check (stock_on_hand >= 0),
  published_at   timestamptz,
  archived_at    timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index parts_browse on parts (category_slug, status) where status = 'published';
create index parts_brand on parts (brand_slug) where status = 'published';

create table part_images (
  id          uuid primary key default gen_random_uuid(),
  part_id     uuid not null references parts(id) on delete cascade,
  url         text not null,
  alt         text not null,             -- required, not nullable
  sort_order  smallint not null default 0
);

create table part_specs (
  part_id     uuid not null references parts(id) on delete cascade,
  label       text not null,             -- 'Rotor diameter'
  value       text not null,             -- '355 x 32mm'
  sort_order  smallint not null default 0,
  primary key (part_id, label)
);

create type badge as enum ('new', 'oem', 'track', 'bestseller');

create table part_badges (
  part_id  uuid not null references parts(id) on delete cascade,
  badge    badge not null,
  primary key (part_id, badge)
);
```

`stock_on_hand` on `parts` is a **projection** of `stock_ledger` (section 7) kept for fast reads. The
ledger is the source of truth; a nightly job reconciles the two.

## 6. Cart

```sql
create table carts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references profiles(id) on delete cascade,
  guest_token text unique,               -- for signed-out carts
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (user_id is not null or guest_token is not null)
);

create unique index carts_one_per_user on carts (user_id) where user_id is not null;

create table cart_lines (
  id          uuid primary key default gen_random_uuid(),
  cart_id     uuid not null references carts(id) on delete cascade,
  part_id     uuid not null references parts(id),
  qty         integer not null check (qty > 0),
  added_for_vehicle_id uuid references garage_vehicles(id),  -- which car it was bought for
  created_at  timestamptz not null default now(),
  unique (cart_id, part_id)
);
```

Cart lines store **no price**. Price is read from `parts` at render and re-validated at checkout, so
a stale cart can never carry an old price into a payment.

`added_for_vehicle_id` is what lets a cart line show a fitment badge - the fitment promise carried
through to checkout.

## 7. Orders, payments, stock

Order lines are a **snapshot**. Once written they never change, whatever later happens to the
catalogue.

```sql
create type order_status as enum ('processing', 'in_transit', 'delivered', 'cancelled');

create table orders (
  id              uuid primary key default gen_random_uuid(),
  reference       text not null unique,      -- 'NS-48210'
  user_id         uuid references profiles(id),
  email           text not null,
  status          order_status not null default 'processing',
  subtotal_cents  integer not null,
  shipping_cents  integer not null default 0,
  tax_cents       integer not null default 0,
  total_cents     integer not null,
  vehicle_label   text,                      -- '2022 Subaru WRX', denormalised on purpose
  shipping_address jsonb not null,
  placed_at       timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index orders_by_user on orders (user_id, placed_at desc);

create table order_lines (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references orders(id) on delete cascade,
  part_id       uuid references parts(id),   -- nullable: part may be archived later
  sku           text not null,               -- snapshot
  name          text not null,               -- snapshot
  brand_name    text not null,               -- snapshot
  image_url     text not null,               -- snapshot
  unit_price_cents integer not null,         -- snapshot
  qty           integer not null check (qty > 0)
);

create type payment_status as enum ('pending', 'succeeded', 'failed', 'refunded');

create table payments (
  id                  uuid primary key default gen_random_uuid(),
  order_id            uuid references orders(id) on delete cascade,
  provider            text not null default 'stripe',
  session_id          text not null unique,  -- Stripe Checkout Session id
  payment_intent_id   text unique,
  status              payment_status not null default 'pending',
  amount_cents        integer not null,
  currency            text not null default 'usd',
  raw_event_id        text unique,           -- idempotency key for webhooks
  created_at          timestamptz not null default now()
);
```

**No card data.** No PAN, CVC, expiry or cardholder name is stored, logged or transmitted through
North Star. Stripe hosted Checkout holds all of it. `payments` stores identifiers only.

`raw_event_id` makes webhook handling idempotent: a duplicate Stripe delivery hits the unique
constraint and is discarded, so `checkout.session.completed` can never create two orders.

```sql
create type stock_reason as enum ('purchase', 'restock', 'adjustment', 'cancellation');

create table stock_ledger (
  id          uuid primary key default gen_random_uuid(),
  part_id     uuid not null references parts(id) on delete cascade,
  delta       integer not null,          -- negative for a sale
  reason      stock_reason not null,
  order_id    uuid references orders(id),
  actor_id    uuid references profiles(id),
  note        text,
  created_at  timestamptz not null default now()
);

create index stock_ledger_by_part on stock_ledger (part_id, created_at desc);
```

**Oversell is structurally impossible**, not merely unlikely: the sale writes a ledger row and
decrements `parts.stock_on_hand` in one transaction under `select ... for update` on the part row.
The `stock_on_hand >= 0` check constraint aborts the transaction rather than allowing a negative.

## 8. Reviews and Q&A (P2)

```sql
create type moderation_status as enum ('pending', 'approved', 'rejected');

create table reviews (
  id            uuid primary key default gen_random_uuid(),
  part_id       uuid not null references parts(id) on delete cascade,
  user_id       uuid not null references profiles(id) on delete cascade,
  order_line_id uuid references order_lines(id),   -- present = verified purchase
  vehicle_label text,                              -- '2022 Subaru WRX'
  rating        smallint not null check (rating between 1 and 5),
  title         text not null,
  body          text not null,
  status        moderation_status not null default 'pending',
  rejected_reason text,
  helpful_count integer not null default 0,
  created_at    timestamptz not null default now(),
  unique (part_id, user_id)                        -- one review per part per account
);

create index reviews_public on reviews (part_id, created_at desc) where status = 'approved';

create table review_votes (
  review_id  uuid not null references reviews(id) on delete cascade,
  user_id    uuid not null references profiles(id) on delete cascade,
  helpful    boolean not null,
  primary key (review_id, user_id)
);

create table questions (
  id         uuid primary key default gen_random_uuid(),
  part_id    uuid not null references parts(id) on delete cascade,
  user_id    uuid not null references profiles(id) on delete cascade,
  body       text not null,
  status     moderation_status not null default 'pending',
  created_at timestamptz not null default now()
);

create table answers (
  id          uuid primary key default gen_random_uuid(),
  question_id uuid not null references questions(id) on delete cascade,
  user_id     uuid not null references profiles(id) on delete cascade,
  body        text not null,
  is_staff    boolean not null default false,
  status      moderation_status not null default 'pending',
  created_at  timestamptz not null default now()
);
```

`parts.rating_avg` and `parts.rating_count` are updated by trigger when a review is approved or
removed - never recomputed on the read path.

## 9. Wishlist, search, audit

```sql
create table wishlist_items (
  user_id    uuid not null references profiles(id) on delete cascade,
  part_id    uuid not null references parts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, part_id)
);

create table recently_viewed (
  user_id    uuid not null references profiles(id) on delete cascade,
  part_id    uuid not null references parts(id) on delete cascade,
  viewed_at  timestamptz not null default now(),
  primary key (user_id, part_id)
);

-- P3. Materialised view refreshed on part publish.
create materialized view search_documents as
select
  p.id as part_id,
  p.slug,
  setweight(to_tsvector('english', p.name), 'A') ||
  setweight(to_tsvector('english', b.name), 'B') ||
  setweight(to_tsvector('english', p.sku), 'B') ||
  setweight(to_tsvector('english', c.name), 'C') ||
  setweight(to_tsvector('english', p.blurb), 'D') as document
from parts p
join brands b on b.slug = p.brand_slug
join categories c on c.slug = p.category_slug
where p.status = 'published';

create index search_documents_gin on search_documents using gin (document);
create index parts_name_trgm on parts using gin (name gin_trgm_ops);  -- typo tolerance

create table audit_log (
  id          uuid primary key default gen_random_uuid(),
  actor_id    uuid references profiles(id),
  action      text not null,             -- 'part.publish', 'order.status_change'
  entity      text not null,             -- 'parts'
  entity_id   uuid,
  before      jsonb,
  after       jsonb,
  created_at  timestamptz not null default now()
);
```

Every admin mutation writes an `audit_log` row. It is append-only - no update or delete policy
exists for any role.

## 10. Row level security

RLS is enabled on every table. Defaults:

| Table | Public read | Owner write | Admin |
|---|---|---|---|
| `categories`, `brands`, `vehicle_makes`, `vehicle_models` | yes | no | full |
| `parts`, `part_images`, `part_specs`, `part_badges`, `part_fitment` | yes, `status = 'published'` only | no | full |
| `profiles` | no | own row | read |
| `garage_vehicles`, `wishlist_items`, `recently_viewed` | no | own rows | none |
| `carts`, `cart_lines` | no | own cart (or matching `guest_token`) | none |
| `orders`, `order_lines` | no | own rows, read only | full |
| `payments`, `stock_ledger` | no | none - service role only | read |
| `reviews`, `questions`, `answers` | yes, `status = 'approved'` only | own row, insert + edit while `pending` | full |
| `audit_log` | no | none | read only |

Example:

```sql
alter table orders enable row level security;

create policy orders_owner_read on orders
  for select using (auth.uid() = user_id);

create policy orders_admin_all on orders
  for all using (exists (
    select 1 from admin_roles r where r.user_id = auth.uid() and r.role in ('admin','support')
  ));
```

Writes to `orders`, `payments` and `stock_ledger` happen only through the service role in a webhook
handler. No client-reachable policy grants insert on them.

## 11. Seed: static data to database

The migration source is the existing code, not a spreadsheet. Mapping:

| Source (today) | Target table | Notes |
|---|---|---|
| `VEHICLE_TREE` in `src/lib/vehicles.ts` | `vehicle_makes`, `vehicle_models` | 8 makes; each `[from, to]` becomes `year_from` / `year_to` |
| `CATEGORIES` in `src/lib/catalog.ts` | `categories` | 6 rows; `blurb` carries over, `photo` key is dropped |
| Distinct `brand` values in `SEEDS` | `brands` | 3 rows: Meridian, North Star, Northbound |
| `SEEDS` in `src/lib/catalog.ts` | `parts` | 27 rows; `price` (dollars) becomes `price_cents` = `price * 100`; `status` = `published` |
| `Seed.photos` via `src/lib/images.ts` | `part_images` | Resolved Unsplash URLs; **alt text must be written by hand** - the seed has none |
| `Seed.specs` record | `part_specs` | Key becomes `label`, insertion order becomes `sort_order` |
| `Seed.badges` | `part_badges` | One row per badge |
| `Seed.fits` (`FitmentRef[]`) | `part_fitment` | Resolve `make` + `model` to `model_id`, then copy the year range |
| `Seed.stock` | `stock_ledger` + `parts.stock_on_hand` | One `restock` ledger row per part |
| `Seed.rating` / `Seed.reviews` | `parts.rating_avg` / `rating_count` | Seeded values; no `reviews` rows are fabricated |
| `DEMO_ORDERS` in `src/lib/orders.ts` | nothing | Demo fixtures. **Not migrated** - a real store starts with zero orders. |

Constraint on the seed script: it is **idempotent** and keyed on `slug` / `sku`, so re-running it
against a populated database updates rather than duplicates.

## 12. Migrations

- Drizzle schema in `src/db/schema/*.ts`, one file per domain (catalogue, fitment, orders, reviews).
- `drizzle-kit generate` produces SQL in `drizzle/`; generated SQL is committed and reviewed as code.
- Migrations are forward-only. A mistake is fixed by a new migration, never by editing an applied one.
- Every migration that changes a table with data ships with its backfill in the same transaction.
- RLS policies live in migrations too - policy drift between environments is a security bug.
