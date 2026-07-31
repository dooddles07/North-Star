"use client";

import { Car, X } from "lucide-react";

import { formatVehicle } from "@/lib/vehicles";
import { useGarage } from "@/store/garage";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

export { useHydrated };

export function ActiveVehicleChip({ className }: { className?: string }) {
  const hydrated = useHydrated();
  const active = useGarage((s) => s.active);
  const setActive = useGarage((s) => s.setActive);

  if (!hydrated || !active) return null;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 border border-steel bg-surface py-1.5 pl-2.5 pr-1.5",
        className,
      )}
    >
      <Car className="size-3.5 text-amber" aria-hidden />
      <span className="spec text-chrome">{formatVehicle(active)}</span>
      <button
        type="button"
        onClick={() => setActive(null)}
        aria-label={`Clear active vehicle ${formatVehicle(active)}`}
        // Visually 24px to fit the chip, but the pseudo-element pushes the hit
        // area out to a comfortable touch target.
        className="relative grid size-6 place-items-center text-chrome-dim transition-colors after:absolute after:-inset-2.5 after:content-[''] hover:text-signal-hot"
      >
        <X className="size-3.5" />
      </button>
    </span>
  );
}
