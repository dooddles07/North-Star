"use client";

/**
 * Interaction model adapted from 21st.dev - beratberkayg/product-card-1
 * (fade carousel, badge stack, wishlist toggle, add-to-cart pending/success).
 * The apparel affordances it shipped with - colour swatches and size chips -
 * are replaced with what an auto part actually needs: fitment status and SKU.
 */

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, m } from "motion/react";
import { Check, Heart, Loader2, Plus, Star } from "lucide-react";
import { toast } from "sonner";

import type { Part } from "@/lib/catalog";
import { money, discountPercent } from "@/lib/format";
import { fitsVehicle } from "@/lib/vehicles";
import { useCart } from "@/store/cart";
import { useGarage } from "@/store/garage";
import { useWishlist } from "@/store/wishlist";
import { cn } from "@/lib/utils";

const BADGE_LABEL: Record<string, string> = {
  new: "New",
  oem: "OEM",
  track: "Track",
  bestseller: "Best seller",
};

type Status = "idle" | "pending" | "added";

export function ProductCard({ part, priority = false }: { part: Part; priority?: boolean }) {
  const [frame, setFrame] = useState(0);
  const [status, setStatus] = useState<Status>("idle");

  const add = useCart((s) => s.add);
  const active = useGarage((s) => s.active);
  const wishlisted = useWishlist((s) => s.ids.includes(part.id));
  const toggleWish = useWishlist((s) => s.toggle);

  const fits = fitsVehicle(part.fits, active);
  const off = discountPercent(part.price, part.compareAt);

  const handleAdd = () => {
    if (status !== "idle") return;
    setStatus("pending");
    window.setTimeout(() => {
      add(part, 1);
      setStatus("added");
      window.setTimeout(() => setStatus("idle"), 1600);
    }, 450);
  };

  return (
    <article className="group relative flex flex-col border border-steel bg-surface transition-colors duration-200 hover:border-steel-bright focus-within:border-signal">
      {/* Media */}
      <div className="relative aspect-square overflow-hidden bg-carbon">
        <AnimatePresence mode="popLayout" initial={false}>
          <m.div
            key={frame}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="absolute inset-0"
          >
            <Image
              src={part.images[frame]}
              alt={`${part.brand} ${part.name}`}
              fill
              sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw"
              priority={priority}
              className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
            />
          </m.div>
        </AnimatePresence>

        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-carbon via-carbon/10 to-transparent opacity-90"
        />

        {/* Badges */}
        <div className="pointer-events-none absolute left-3 top-3 z-20 flex flex-col items-start gap-1.5">
          {part.badges?.map((b) => (
            <span
              key={b}
              className="spec bg-carbon/90 px-2 py-1 text-[10px] text-chrome backdrop-blur-sm"
            >
              {BADGE_LABEL[b]}
            </span>
          ))}
          {off ? (
            <span className="spec bg-signal px-2 py-1 text-[10px] text-white">-{off}%</span>
          ) : null}
        </div>

        {/* Wishlist - real button, above the stretched link */}
        <button
          type="button"
          onClick={() => {
            toggleWish(part.id);
            toast(wishlisted ? "Removed from wishlist" : "Saved to wishlist", {
              description: part.name,
            });
          }}
          aria-pressed={wishlisted}
          aria-label={wishlisted ? `Remove ${part.name} from wishlist` : `Save ${part.name} to wishlist`}
          className="absolute right-2 top-2 z-20 grid size-11 place-items-center text-chrome-dim transition-colors hover:text-chrome"
        >
          <Heart className={cn("size-5", wishlisted && "fill-signal text-signal")} />
        </button>

        {/* Frame selector */}
        {part.images.length > 1 ? (
          <div className="absolute bottom-3 left-3 z-20 flex gap-1.5">
            {part.images.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setFrame(i)}
                aria-label={`View image ${i + 1} of ${part.images.length}`}
                aria-current={i === frame}
                className="grid h-11 w-6 place-items-center"
              >
                <span
                  className={cn(
                    "block h-0.5 w-4 transition-all duration-200",
                    i === frame ? "bg-signal" : "bg-chrome/30",
                  )}
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="spec">{part.sku}</span>
          <span className="flex items-center gap-1 text-xs text-chrome-dim">
            <Star className="size-3 fill-amber text-amber" aria-hidden />
            <span className="font-medium text-chrome">{part.rating}</span>
            <span className="sr-only">out of 5 from</span>
            <span>({part.reviews})</span>
          </span>
        </div>

        <h3 className="line-clamp-2 min-h-11 text-base font-semibold leading-snug text-chrome">
          {/* Stretched link: whole card is the target, buttons above sit at z-20 */}
          <Link href={`/shop/${part.slug}`} className="outline-none before:absolute before:inset-0 before:z-10">
            {part.name}
          </Link>
        </h3>

        <p className="spec text-chrome-dim">{part.brand}</p>

        {/* Fitment - the signal that matters most on this card */}
        {active ? (
          <p
            className={cn(
              "spec flex items-center gap-1.5",
              fits ? "text-amber" : "text-chrome-dim",
            )}
          >
            <span
              aria-hidden
              className={cn("inline-block size-1.5 rounded-full", fits ? "bg-amber" : "bg-steel-bright")}
            />
            {fits ? "Fits your vehicle" : "Not verified for your vehicle"}
          </p>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-lg font-bold text-chrome">{money(part.price)}</span>
            {part.compareAt ? (
              <span className="font-mono text-xs text-chrome-dim line-through">
                {money(part.compareAt)}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={status !== "idle"}
            aria-label={`Add ${part.name} to cart`}
            className={cn(
              "relative z-20 grid size-11 place-items-center border transition-colors duration-200",
              status === "added"
                ? "border-amber bg-amber text-carbon"
                : "border-steel-bright bg-carbon text-chrome hover:border-signal hover:bg-signal hover:text-white",
              status === "pending" && "opacity-70",
            )}
          >
            {status === "pending" ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : status === "added" ? (
              <Check className="size-4" aria-hidden />
            ) : (
              <Plus className="size-4" aria-hidden />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
