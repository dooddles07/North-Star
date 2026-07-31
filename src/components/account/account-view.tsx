"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Car, Check, LogOut, Package, Trash2 } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FitmentSelect } from "@/components/fitment/fitment-select";
import { ProductCard } from "@/components/shop/product-card";
import { useHydrated } from "@/components/fitment/active-vehicle";
import { PARTS } from "@/lib/catalog";
import { DEMO_ORDERS, STATUS_LABEL } from "@/lib/orders";
import { money } from "@/lib/format";
import { formatVehicle } from "@/lib/vehicles";
import { useGarage, vehicleKey } from "@/store/garage";
import { useSession } from "@/store/session";
import { useWishlist } from "@/store/wishlist";
import { cn } from "@/lib/utils";

export function AccountView() {
  const router = useRouter();
  const hydrated = useHydrated();
  const user = useSession((s) => s.user);
  const signOut = useSession((s) => s.signOut);

  const vehicles = useGarage((s) => s.vehicles);
  const active = useGarage((s) => s.active);
  const setActive = useGarage((s) => s.setActive);
  const removeVehicle = useGarage((s) => s.removeVehicle);

  const wishIds = useWishlist((s) => s.ids);
  const wishParts = PARTS.filter((p) => wishIds.includes(p.id));

  if (!hydrated) return <div className="min-h-[60svh]" />;

  if (!user) {
    return (
      <div className="mx-auto max-w-[1600px] px-4 pb-24 pt-28 sm:px-6 lg:px-10">
        <div className="border border-steel bg-surface px-6 py-24 text-center">
          <h1 className="heading-tight text-2xl font-bold text-chrome">Sign in to view your garage</h1>
          <p className="mx-auto mt-3 max-w-sm text-sm text-chrome-dim">
            Saved vehicles, orders and wishlist live here.
          </p>
          <Link
            href="/login"
            className="mt-7 inline-flex h-12 items-center border border-signal bg-signal px-7 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-signal-hot"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 pb-24 pt-28 sm:px-6 lg:px-10">
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-steel pb-8">
        <div>
          <p className="spec mb-3 text-signal-hot">Account</p>
          <h1 className="heading-tight text-4xl font-bold text-chrome sm:text-5xl">{user.name}</h1>
          <p className="mt-2 font-mono text-sm text-chrome-dim">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            signOut();
            router.push("/");
          }}
          className="flex h-11 items-center gap-2 border border-steel px-4 text-xs font-semibold uppercase tracking-wider text-chrome transition-colors hover:border-signal"
        >
          <LogOut className="size-3.5" aria-hidden />
          Sign out
        </button>
      </header>

      <Tabs defaultValue="garage">
        <TabsList className="mb-8 bg-surface">
          <TabsTrigger value="garage">Garage ({vehicles.length})</TabsTrigger>
          <TabsTrigger value="orders">Orders ({DEMO_ORDERS.length})</TabsTrigger>
          <TabsTrigger value="wishlist">Wishlist ({wishParts.length})</TabsTrigger>
        </TabsList>

        {/* Garage */}
        <TabsContent value="garage" className="space-y-8">
          <div className="border border-steel bg-surface p-6">
            <h2 className="spec mb-1 text-chrome">Add a vehicle</h2>
            <p className="mb-5 text-xs text-chrome-dim">
              The active vehicle is what every fitment check on the site compares against.
            </p>
            <FitmentSelect />
          </div>

          {vehicles.length === 0 ? (
            <p className="text-sm text-chrome-dim">No vehicles saved yet.</p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {vehicles.map((v) => {
                const isActive = active && vehicleKey(active) === vehicleKey(v);
                return (
                  <li
                    key={vehicleKey(v)}
                    className={cn(
                      "flex items-center justify-between gap-3 border p-5 transition-colors",
                      isActive ? "border-amber/50 bg-amber/[0.06]" : "border-steel bg-surface",
                    )}
                  >
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-sm font-semibold text-chrome">
                        <Car className={cn("size-4", isActive ? "text-amber" : "text-chrome-dim")} aria-hidden />
                        {formatVehicle(v)}
                      </p>
                      {isActive ? <p className="spec mt-1.5 text-amber">Active</p> : null}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {!isActive ? (
                        <button
                          type="button"
                          onClick={() => setActive(v)}
                          aria-label={`Make ${formatVehicle(v)} the active vehicle`}
                          className="grid size-11 place-items-center text-chrome-dim transition-colors hover:text-amber"
                        >
                          <Check className="size-4" />
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => removeVehicle(v)}
                        aria-label={`Remove ${formatVehicle(v)}`}
                        className="grid size-11 place-items-center text-chrome-dim transition-colors hover:text-signal-hot"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </TabsContent>

        {/* Orders */}
        <TabsContent value="orders">
          <ul className="space-y-3">
            {DEMO_ORDERS.map((order) => (
              <li key={order.id} className="border border-steel bg-surface">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-steel p-5">
                  <div>
                    <p className="font-mono text-sm font-bold text-chrome">{order.id}</p>
                    <p className="spec mt-1">
                      {order.placed} &middot; {order.vehicle}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span
                      className={cn(
                        "spec flex items-center gap-1.5",
                        order.status === "delivered" ? "text-chrome-dim" : "text-amber",
                      )}
                    >
                      <Package className="size-3.5" aria-hidden />
                      {STATUS_LABEL[order.status]}
                    </span>
                    <span className="font-mono text-sm font-bold text-chrome">
                      {money(order.total)}
                    </span>
                  </div>
                </div>

                <ul className="divide-y divide-steel">
                  {order.lines.map((l) => (
                    <li key={l.sku} className="flex items-center gap-4 p-4">
                      <div className="relative size-14 shrink-0 overflow-hidden border border-steel">
                        <Image src={l.image} alt="" fill sizes="56px" className="object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-chrome">{l.name}</p>
                        <p className="spec mt-1">
                          {l.sku} &middot; Qty {l.qty}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </TabsContent>

        {/* Wishlist */}
        <TabsContent value="wishlist">
          {wishParts.length === 0 ? (
            <div className="border border-steel bg-surface px-6 py-20 text-center">
              <h2 className="heading-tight text-xl font-bold text-chrome">Nothing saved yet</h2>
              <p className="mx-auto mt-3 max-w-sm text-sm text-chrome-dim">
                Tap the heart on any part to keep it here.
              </p>
              <Link
                href="/shop"
                className="mt-6 inline-flex h-12 items-center border border-signal bg-signal px-7 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-signal-hot"
              >
                Browse parts
              </Link>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {wishParts.map((p) => (
                <li key={p.id} className="min-w-0">
                  <ProductCard part={p} />
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
