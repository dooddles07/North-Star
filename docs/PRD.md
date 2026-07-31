# North Star - Product Requirements

Status: **draft**. Target: turn the current demo storefront into a real store.
Last updated: 2026-07-31.

> **Where the product is today.** The repo ships a working storefront with no server, no database
> and no payments. Catalogue (27 SKUs, 3 brands, 6 categories), orders and stock are static data in
> `src/lib/`; cart, garage, wishlist and session are Zustand stores persisted to `localStorage`.
> Everything below marked P0-P3 is **not built yet**.

Related: [ARCHITECTURE.md](ARCHITECTURE.md) - how it is built. [SCHEMA.md](SCHEMA.md) - the data
model. [DESIGN.md](DESIGN.md) - the visual system. [RULES.md](RULES.md) - engineering rules.

---

## 1. Problem

Buying performance and OEM auto parts online fails in one specific way: **you cannot tell whether the
part fits your car.** Listings bury fitment in a spec table, in free text, or not at all. The buyer
guesses, orders, and finds out at install time. The cost lands on both sides - the buyer loses a
weekend, the store eats a return, a restock and a reputation hit.

Generic e-commerce platforms model apparel (size, colour). They do not model a part validated
against a make, a model and an inclusive model-year range.

## 2. The promise

**Fitment certainty.** Tell North Star what you drive once. From then on every listing, filter,
badge, search result, cart line and order shows a definitive answer: this fits your car, or it does
not.

That single promise is the product's spine, and it is why the fitment engine is architecture rather
than a feature (see [ARCHITECTURE.md](ARCHITECTURE.md#2-the-fitment-spine)).

## 3. Who it is for

| Buyer | What they need | What breaks them today |
|---|---|---|
| **Enthusiast** - modifies one car over years | Confidence a part suits the build, not just the chassis | Fitment listed by chassis code they have to decode |
| **DIY installer** - fixes their own daily | The right part, first time, cheapest credible option | Wrong part arrives, car is on jack stands |
| **Shop tech** - orders for customer cars | Speed across many vehicles, saved vehicle list, order history | Re-entering vehicle details per order, no reorder path |

Jobs to be done:

1. "Confirm this part fits my exact car before I pay."
2. "Show me only what fits, then let me compare on price and quality."
3. "Keep my vehicles so I never re-enter them."
4. "Tell me it is in stock and when it lands."
5. "Let me reorder what I bought last time."

## 4. Scope

Phased. Each phase ships independently and leaves the store in a working state.

### P0 - Core commerce (makes it a real store)

Everything needed to take money legitimately.

| # | Story | Acceptance criteria |
|---|---|---|
| P0-1 | As a buyer I create an account with email + password or OAuth | Real credential verification, server-held session, email confirmation, password reset. The demo session store is removed, not extended. |
| P0-2 | As a buyer I save vehicles to a garage that survives devices | Garage persists server-side against my account; the active vehicle drives every fitment check; signed-out garage in `localStorage` merges into the account on sign-in without duplicates. |
| P0-3 | As a buyer I browse a catalogue served from the database | Categories, brands, parts, images, specs and fitment come from Postgres. Listing, filtering and sorting behave as they do now, including relevance sort floating fitting parts first. |
| P0-4 | As a buyer I see a definitive fitment verdict on every part | Verdict is computed server-side from `part_fitment`, never client-guessed. Three states only: fits / does not fit / no vehicle selected. |
| P0-5 | As a buyer my cart follows my account | Cart lives server-side, keyed to account or guest token. Prices and stock re-validate at read; a stale price never carries into checkout. |
| P0-6 | As a buyer I pay by card | Stripe hosted Checkout. No card number, CVC or expiry ever reaches North Star servers or the client bundle. Payment failures leave the cart intact. |
| P0-7 | As a buyer I receive an order confirmation | Order row created only on verified `checkout.session.completed` webhook. Receipt email within 60s. Duplicate webhook deliveries produce exactly one order. |
| P0-8 | As the store, stock decrements correctly | Stock moves through an append-only ledger. Concurrent checkouts cannot drive stock below zero. Oversell is impossible, not merely unlikely. |
| P0-9 | As a buyer I see my orders | Order history with status, lines, totals and the vehicle it was bought for. Line data is immutable - later catalogue edits never rewrite past orders. |

Out of P0: refunds/returns self-service (handled manually in Stripe), guest checkout beyond a single
session, saved payment methods.

### P1 - Admin / catalogue CMS

The store cannot be run without this; it ships immediately after P0.

| # | Story | Acceptance criteria |
|---|---|---|
| P1-1 | As an admin I sign into `/admin` | Role-gated at the server, not by hiding UI. Non-admins get 404, not 403. |
| P1-2 | As an admin I create and edit parts | Name, SKU, brand, category, price, blurb, specs, badges. Draft vs published state. Publishing revalidates the affected cached pages. |
| P1-3 | As an admin I manage fitment | Add and remove make/model/year-range rows per part. Overlapping ranges collapse rather than duplicate. Invalid ranges (`year_from > year_to`) are rejected. |
| P1-4 | As an admin I upload images | Multiple images per part, ordered, alt text required. Uploads replace the curated Unsplash pool in `src/lib/images.ts`. |
| P1-5 | As an admin I adjust stock | Manual adjustment writes a ledger entry with a reason and an actor. |
| P1-6 | As an admin I move an order along | Status transitions processing to in-transit to delivered, each with a timestamp and an audit row; status email on transition. |

### P2 - Reviews and Q&A

| # | Story | Acceptance criteria |
|---|---|---|
| P2-1 | As a buyer I review a part I bought | Review allowed only where an order line for that part exists against my account; badged "verified purchase". One review per part per account. |
| P2-2 | As a buyer I see aggregate ratings | Rating average and count are maintained on the part row, not recomputed per request. |
| P2-3 | As a buyer I state which car I ran it on | Review carries the vehicle. Readers can filter reviews to their own vehicle - the fitment promise extended to opinion. |
| P2-4 | As a buyer I ask a question about a part | Public question, answered by an admin or another verified owner. |
| P2-5 | As an admin I moderate | Pending queue; nothing appears publicly before approval. Reject carries a reason. Rate-limited submission. |

### P3 - Search and recommendations

| # | Story | Acceptance criteria |
|---|---|---|
| P3-1 | As a buyer I search in one box | Full-text over name, brand, SKU, category and blurb. Typo tolerance on names via trigram. Results in under 300ms at catalogue scale. |
| P3-2 | As a buyer search knows my car | With an active vehicle, fitting parts rank above non-fitting ones at equal text relevance, and a "fits your car" toggle filters hard. |
| P3-3 | As a buyer I see relevant parts on a PDP | "Fits your car" and "bought together" rails, both fitment-filtered. |
| P3-4 | As a buyer I find what I looked at before | Recently viewed, per account, capped and privacy-respecting. |

## 5. Non-goals

Not in this product, at any phase, unless the strategy changes:

- Third-party sellers / marketplace mechanics.
- Installer booking or scheduling.
- Native mobile apps - the web app is responsive and that is the surface.
- User-generated build pages or social features.
- International tax and duty calculation beyond what Stripe Tax provides.
- A second animation library, or any dependency that duplicates one already in `package.json`.

## 6. Success metrics

| Metric | Why it matters | Target |
|---|---|---|
| Fitment-filtered session to add-to-cart rate | Measures whether fitment certainty converts | > 2x the unfiltered rate |
| Returns attributed to "wrong fit" | The failure the product exists to remove | < 1% of orders |
| Checkout start to completion | Payment flow health | > 70% |
| Vehicle saved within first session | Garage adoption is the leading indicator for everything else | > 40% of new accounts |
| PDP p75 LCP | The catalogue is the product | < 2.0s |
| Admin time to publish a part | Whether the CMS is actually usable | < 3 min |

## 7. Cost model

v1 runs at **$0 fixed cost**. Only Stripe's per-transaction fee and a domain are unavoidable.

| Concern | Free tier (v1) | Limit that forces the upgrade | Paid step |
|---|---|---|---|
| Hosting | Vercel Hobby | Commercial use, or 100 GB/mo bandwidth | Vercel Pro, $20/mo |
| Database | Supabase Free | 500 MB DB, project paused after 7 days idle | Supabase Pro, $25/mo (or Neon Scale) |
| Auth | Supabase Auth | 50,000 MAU | Included in Supabase Pro |
| Payments | Stripe test mode | Going live | Stripe live: 2.9% + 30c per charge, no monthly fee |
| Transactional email | Resend Free | 3,000 emails/mo, 100/day | Resend Pro, $20/mo |
| Image storage | Supabase Storage | 1 GB stored, 5 GB egress/mo | Cloudflare R2 + Images, ~$5/mo at this scale |
| Search | Postgres FTS + `pg_trgm` | Roughly 50k SKUs, or when faceted latency exceeds 300ms | Typesense Cloud, from $19/mo |
| Error tracking | Sentry Free | 5k errors/mo | Sentry Team, $26/mo |

**Upgrade trigger, plainly:** the day the store takes a real payment, Vercel Hobby's non-commercial
terms no longer apply. Budget roughly **$45/mo** at that point (Vercel Pro + Supabase Pro), climbing
to about **$110/mo** with email, search and error tracking on paid tiers.

Cost-driven constraint: **no dependency that carries a monthly fee enters the stack without an entry
in this table.**

## 8. Launch checklist

- [ ] P0 stories all pass acceptance criteria.
- [ ] Stripe live keys set; webhook endpoint verified against a signed test event.
- [ ] Demo labels removed from checkout and auth - and removed only once the real thing works.
- [ ] `src/store/session.ts` deleted; no client-side credential handling anywhere.
- [ ] RLS enabled and tested on every table holding user data.
- [ ] Seed migration run: 27 SKUs, their fitment rows and the vehicle tree land in Postgres intact.
- [ ] Order confirmation, shipping and password-reset emails deliver and render.
- [ ] Accessibility pass holds: WCAG AA, keyboard, no horizontal scroll at 375/768/1024/1440.
- [ ] Backups configured and one restore rehearsed.
- [ ] Terms, privacy policy, returns policy published.
- [ ] `docs/CHANGELOG.md` 1.0.0 entry written.
