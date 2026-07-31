"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, TriangleAlert } from "lucide-react";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { PARTS } from "@/lib/catalog";
import { money } from "@/lib/format";
import { fitsVehicle, formatVehicle } from "@/lib/vehicles";
import { cartTotals, useCart, SHIPPING_THRESHOLD } from "@/store/cart";
import { useGarage } from "@/store/garage";
import { cn } from "@/lib/utils";

export function CartDrawer() {
  const open = useCart((s) => s.open);
  const setOpen = useCart((s) => s.setOpen);
  const lines = useCart((s) => s.lines);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const active = useGarage((s) => s.active);

  const { subtotal, shipping, total } = cartTotals(lines);
  const toFreeShipping = Math.max(0, SHIPPING_THRESHOLD - subtotal);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 border-l border-steel bg-carbon p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-steel px-5 py-4">
          <SheetTitle className="font-display text-sm text-chrome">
            Cart ({lines.reduce((n, l) => n + l.qty, 0)})
          </SheetTitle>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <ShoppingBag className="size-8 text-chrome-dim" aria-hidden />
            <p className="text-sm text-chrome-dim">
              Nothing in the cart yet. Pick a vehicle and we will only show you parts that fit it.
            </p>
            <Link
              href="/shop"
              onClick={() => setOpen(false)}
              className="border border-signal bg-signal px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-signal-hot"
            >
              Browse parts
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-steel overflow-y-auto">
              {lines.map((l) => {
                const part = PARTS.find((p) => p.id === l.partId);
                const mismatch = active && part && !fitsVehicle(part.fits, active);

                return (
                  <li key={l.partId} className="flex gap-3 p-4">
                    <Link
                      href={`/shop/${l.slug}`}
                      onClick={() => setOpen(false)}
                      className="relative size-20 shrink-0 overflow-hidden border border-steel bg-surface"
                    >
                      <Image src={l.image} alt="" fill sizes="80px" className="object-cover" />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <Link
                        href={`/shop/${l.slug}`}
                        onClick={() => setOpen(false)}
                        className="line-clamp-2 text-sm font-medium text-chrome hover:text-signal-hot"
                      >
                        {l.name}
                      </Link>
                      <span className="spec">{l.sku}</span>

                      {mismatch ? (
                        <span className="flex items-start gap-1.5 text-[11px] leading-tight text-amber">
                          <TriangleAlert className="mt-px size-3 shrink-0" aria-hidden />
                          Not verified for your {formatVehicle(active)}
                        </span>
                      ) : null}

                      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                        <div className="flex items-center border border-steel">
                          <button
                            type="button"
                            onClick={() => setQty(l.partId, l.qty - 1)}
                            aria-label={`Decrease quantity of ${l.name}`}
                            className="grid size-9 place-items-center text-chrome-dim transition-colors hover:text-chrome"
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <span className="w-8 text-center font-mono text-sm text-chrome" aria-live="polite">
                            {l.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQty(l.partId, l.qty + 1)}
                            aria-label={`Increase quantity of ${l.name}`}
                            className="grid size-9 place-items-center text-chrome-dim transition-colors hover:text-chrome"
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm text-chrome">{money(l.price * l.qty)}</span>
                          <button
                            type="button"
                            onClick={() => remove(l.partId)}
                            aria-label={`Remove ${l.name} from cart`}
                            className="grid size-9 place-items-center text-chrome-dim transition-colors hover:text-signal-hot"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-steel bg-surface p-5">
              {toFreeShipping > 0 ? (
                <p className="spec mb-3 text-amber">{money(toFreeShipping)} more for free shipping</p>
              ) : (
                <p className="spec mb-3 text-amber">Free shipping unlocked</p>
              )}

              <dl className="mb-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-chrome-dim">
                  <dt>Subtotal</dt>
                  <dd className="font-mono text-chrome">{money(subtotal)}</dd>
                </div>
                <div className="flex justify-between text-chrome-dim">
                  <dt>Shipping</dt>
                  <dd className="font-mono text-chrome">{shipping === 0 ? "Free" : money(shipping)}</dd>
                </div>
                <div className="flex justify-between border-t border-steel pt-2 text-base font-semibold text-chrome">
                  <dt>Total</dt>
                  <dd className="font-mono">{money(total)}</dd>
                </div>
              </dl>

              <div className="grid gap-2">
                <Link
                  href="/checkout"
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex h-12 items-center justify-center border border-signal bg-signal",
                    "text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-signal-hot",
                  )}
                >
                  Checkout
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setOpen(false)}
                  className="flex h-12 items-center justify-center border border-steel text-xs font-semibold uppercase tracking-wider text-chrome transition-colors hover:border-steel-bright"
                >
                  View cart
                </Link>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
