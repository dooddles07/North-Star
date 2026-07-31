"use client";

import { useState } from "react";
import { Check, Heart, Loader2, Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import type { Part } from "@/lib/catalog";
import { money, discountPercent, stockLabel } from "@/lib/format";
import { useCart } from "@/store/cart";
import { useWishlist } from "@/store/wishlist";
import { cn } from "@/lib/utils";

type Status = "idle" | "pending" | "added";

const TONE = {
  in: "text-amber",
  low: "text-amber",
  out: "text-chrome-dim",
} as const;

export function BuyBox({ part }: { part: Part }) {
  const [qty, setQty] = useState(1);
  const [status, setStatus] = useState<Status>("idle");

  const add = useCart((s) => s.add);
  const wishlisted = useWishlist((s) => s.ids.includes(part.id));
  const toggleWish = useWishlist((s) => s.toggle);

  const off = discountPercent(part.price, part.compareAt);
  const stock = stockLabel(part.stock);

  const handleAdd = () => {
    if (status !== "idle") return;
    setStatus("pending");
    window.setTimeout(() => {
      add(part, qty);
      setStatus("added");
      window.setTimeout(() => setStatus("idle"), 1800);
    }, 500);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-3xl font-bold text-chrome">{money(part.price)}</span>
          {part.compareAt ? (
            <span className="font-mono text-sm text-chrome-dim line-through">
              {money(part.compareAt)}
            </span>
          ) : null}
          {off ? (
            <span className="spec bg-signal px-2 py-1 text-[10px] text-white">-{off}%</span>
          ) : null}
        </div>
        <span className={cn("spec", TONE[stock.tone])}>{stock.label}</span>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="flex items-center border border-steel">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="grid size-12 place-items-center text-chrome-dim transition-colors hover:text-chrome"
          >
            <Minus className="size-4" />
          </button>
          <span className="w-10 text-center font-mono text-sm text-chrome" aria-live="polite">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => q + 1)}
            aria-label="Increase quantity"
            className="grid size-12 place-items-center text-chrome-dim transition-colors hover:text-chrome"
          >
            <Plus className="size-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={status !== "idle"}
          className={cn(
            "flex h-12 flex-1 items-center justify-center gap-2 border text-xs font-semibold uppercase tracking-wider transition-colors duration-200",
            status === "added"
              ? "border-amber bg-amber text-carbon"
              : "border-signal bg-signal text-white hover:bg-signal-hot",
            status === "pending" && "opacity-80",
          )}
        >
          {status === "pending" ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Adding
            </>
          ) : status === "added" ? (
            <>
              <Check className="size-4" aria-hidden />
              Added to cart
            </>
          ) : (
            <>
              <ShoppingBag className="size-4" aria-hidden />
              Add to cart
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            toggleWish(part.id);
            toast(wishlisted ? "Removed from wishlist" : "Saved to wishlist", {
              description: part.name,
            });
          }}
          aria-pressed={wishlisted}
          aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className="grid size-12 place-items-center border border-steel text-chrome-dim transition-colors hover:border-signal hover:text-chrome"
        >
          <Heart className={cn("size-4", wishlisted && "fill-signal text-signal")} />
        </button>
      </div>
    </div>
  );
}
