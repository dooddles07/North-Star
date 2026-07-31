"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, TriangleAlert } from "lucide-react";

import { PARTS } from "@/lib/catalog";
import { money } from "@/lib/format";
import { fitsVehicle, formatVehicle } from "@/lib/vehicles";
import { cartTotals, useCart } from "@/store/cart";
import { useGarage } from "@/store/garage";
import { useHydrated } from "@/components/fitment/active-vehicle";

export function CartPageView() {
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const active = useGarage((s) => s.active);

  const { subtotal, shipping, tax, total } = cartTotals(lines);

  if (!hydrated) {
    return <div className="min-h-[60svh]" />;
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 pb-24 pt-28 sm:px-6 lg:px-10">
      <h1 className="heading-tight mb-10 text-4xl font-bold text-chrome sm:text-5xl">Cart</h1>

      {lines.length === 0 ? (
        <div className="border border-steel bg-surface px-6 py-24 text-center">
          <ShoppingBag className="mx-auto size-8 text-chrome-dim" aria-hidden />
          <h2 className="heading-tight mt-5 text-2xl font-bold text-chrome">Your cart is empty</h2>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-chrome-dim">
            Tell us what you drive and we will only show you parts with a verified fitment record.
          </p>
          <Link
            href="/shop"
            className="mt-7 inline-flex h-12 items-center border border-signal bg-signal px-7 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-signal-hot"
          >
            Browse parts
          </Link>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
          <ul className="divide-y divide-steel border-y border-steel">
            {lines.map((l) => {
              const part = PARTS.find((p) => p.id === l.partId);
              const mismatch = active && part && !fitsVehicle(part.fits, active);

              return (
                <li key={l.partId} className="flex gap-4 py-5">
                  <Link
                    href={`/shop/${l.slug}`}
                    className="relative size-28 shrink-0 overflow-hidden border border-steel bg-surface sm:size-32"
                  >
                    <Image src={l.image} alt="" fill sizes="128px" className="object-cover" />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/shop/${l.slug}`}
                          className="text-base font-semibold text-chrome transition-colors hover:text-signal-hot"
                        >
                          {l.name}
                        </Link>
                        <p className="spec mt-1">
                          {l.brand} &middot; {l.sku}
                        </p>
                      </div>
                      <span className="font-mono text-base font-bold text-chrome">
                        {money(l.price * l.qty)}
                      </span>
                    </div>

                    {mismatch ? (
                      <p className="flex items-start gap-1.5 text-xs leading-snug text-amber">
                        <TriangleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                        Not verified for your {formatVehicle(active)} - check the fitment table
                        before installing.
                      </p>
                    ) : null}

                    <div className="mt-auto flex items-center gap-2 pt-2">
                      <div className="flex items-center border border-steel">
                        <button
                          type="button"
                          onClick={() => setQty(l.partId, l.qty - 1)}
                          aria-label={`Decrease quantity of ${l.name}`}
                          className="grid size-11 place-items-center text-chrome-dim transition-colors hover:text-chrome"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-9 text-center font-mono text-sm text-chrome" aria-live="polite">
                          {l.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(l.partId, l.qty + 1)}
                          aria-label={`Increase quantity of ${l.name}`}
                          className="grid size-11 place-items-center text-chrome-dim transition-colors hover:text-chrome"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => remove(l.partId)}
                        aria-label={`Remove ${l.name} from cart`}
                        className="grid size-11 place-items-center text-chrome-dim transition-colors hover:text-signal-hot"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <div className="border border-steel bg-surface p-6">
              <h2 className="spec mb-5 text-chrome">Order summary</h2>
              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between text-chrome-dim">
                  <dt>Subtotal</dt>
                  <dd className="font-mono text-chrome">{money(subtotal)}</dd>
                </div>
                <div className="flex justify-between text-chrome-dim">
                  <dt>Shipping</dt>
                  <dd className="font-mono text-chrome">
                    {shipping === 0 ? "Free" : money(shipping)}
                  </dd>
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

              <Link
                href="/checkout"
                className="mt-6 flex h-12 items-center justify-center border border-signal bg-signal text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-signal-hot"
              >
                Checkout
              </Link>
              <Link
                href="/shop"
                className="mt-2 flex h-12 items-center justify-center border border-steel text-xs font-semibold uppercase tracking-wider text-chrome transition-colors hover:border-steel-bright"
              >
                Keep shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
