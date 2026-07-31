"use client";

import Image from "next/image";
import Link from "next/link";
import { Info, Lock } from "lucide-react";

import { money } from "@/lib/format";
import { formatVehicle } from "@/lib/vehicles";
import { cartTotals, useCart } from "@/store/cart";
import { useGarage } from "@/store/garage";
import { useHydrated } from "@/components/fitment/active-vehicle";

export function CheckoutView() {
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const active = useGarage((s) => s.active);
  const { subtotal, shipping, tax, total } = cartTotals(lines);

  if (!hydrated) return <div className="min-h-[60svh]" />;

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-[1600px] px-4 pb-24 pt-28 sm:px-6 lg:px-10">
        <div className="border border-steel bg-surface px-6 py-24 text-center">
          <h1 className="heading-tight text-2xl font-bold text-chrome">Nothing to check out</h1>
          <p className="mx-auto mt-3 max-w-sm text-sm text-chrome-dim">
            Add a part to your cart first.
          </p>
          <Link
            href="/shop"
            className="mt-7 inline-flex h-12 items-center border border-signal bg-signal px-7 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-signal-hot"
          >
            Browse parts
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 pb-24 pt-28 sm:px-6 lg:px-10">
      <h1 className="heading-tight mb-6 text-4xl font-bold text-chrome sm:text-5xl">Checkout</h1>

      {/* Stated plainly rather than buried - this flow takes no payment. */}
      <div className="mb-10 flex items-start gap-3 border border-amber/40 bg-amber/[0.06] p-4">
        <Info className="mt-0.5 size-4 shrink-0 text-amber" aria-hidden />
        <p className="text-sm leading-relaxed text-chrome-dim">
          <span className="font-semibold text-amber">Demo checkout.</span> This is a design
          showcase, not a store. No payment details are collected, nothing is charged, and no order
          is placed. The summary below is the real contents of your cart.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-10">
          <section>
            <h2 className="spec mb-4 text-chrome">Delivery</h2>
            <dl className="divide-y divide-steel border-y border-steel">
              <Row label="Method" value="Standard freight" />
              <Row label="Dispatch" value="Within 24 hours" />
              <Row label="Estimated arrival" value="3-5 business days" />
              {active ? <Row label="Vehicle on file" value={formatVehicle(active)} /> : null}
            </dl>
          </section>

          <section>
            <h2 className="spec mb-4 text-chrome">Payment</h2>
            <div className="flex items-center gap-3 border border-steel bg-surface p-5">
              <Lock className="size-4 shrink-0 text-chrome-dim" aria-hidden />
              <p className="text-sm leading-relaxed text-chrome-dim">
                Payment is not part of this demo. A production build would hand off to a payment
                provider here - card details would never be entered on this page.
              </p>
            </div>
          </section>

          <section>
            <h2 className="spec mb-4 text-chrome">Items ({lines.length})</h2>
            <ul className="divide-y divide-steel border-y border-steel">
              {lines.map((l) => (
                <li key={l.partId} className="flex items-center gap-4 py-4">
                  <div className="relative size-16 shrink-0 overflow-hidden border border-steel bg-surface">
                    <Image src={l.image} alt="" fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-chrome">{l.name}</p>
                    <p className="spec mt-1">
                      {l.sku} &middot; Qty {l.qty}
                    </p>
                  </div>
                  <span className="font-mono text-sm text-chrome">{money(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="border border-steel bg-surface p-6">
            <h2 className="spec mb-5 text-chrome">Summary</h2>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between text-chrome-dim">
                <dt>Subtotal</dt>
                <dd className="font-mono text-chrome">{money(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-chrome-dim">
                <dt>Shipping</dt>
                <dd className="font-mono text-chrome">{shipping === 0 ? "Free" : money(shipping)}</dd>
              </div>
              <div className="flex justify-between text-chrome-dim">
                <dt>Estimated tax</dt>
                <dd className="font-mono text-chrome">{money(tax)}</dd>
              </div>
              <div className="flex justify-between border-t border-steel pt-3 text-lg font-bold text-chrome">
                <dt>Total</dt>
                <dd className="font-mono">{money(total)}</dd>
              </div>
            </dl>

            <button
              type="button"
              disabled
              aria-describedby="checkout-demo-note"
              className="mt-6 flex h-12 w-full cursor-not-allowed items-center justify-center border border-steel bg-surface-raised text-xs font-semibold uppercase tracking-wider text-chrome-dim"
            >
              Place order - disabled
            </button>
            <p id="checkout-demo-note" className="spec mt-3 leading-relaxed">
              Disabled on purpose. No order will be placed.
            </p>

            <Link
              href="/cart"
              className="mt-4 flex h-12 items-center justify-center border border-steel text-xs font-semibold uppercase tracking-wider text-chrome transition-colors hover:border-steel-bright"
            >
              Back to cart
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-6 py-3">
      <dt className="text-sm text-chrome-dim">{label}</dt>
      <dd className="text-right font-mono text-sm text-chrome">{value}</dd>
    </div>
  );
}
