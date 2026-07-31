"use client";

import { Check, CircleAlert, Car } from "lucide-react";

import type { Part } from "@/lib/catalog";
import { fitsVehicle, formatVehicle } from "@/lib/vehicles";
import { useGarage } from "@/store/garage";
import { useHydrated } from "@/components/fitment/active-vehicle";
import { FitmentSelect } from "@/components/fitment/fitment-select";
import { cn } from "@/lib/utils";

export function FitmentCheck({ part }: { part: Part }) {
  const hydrated = useHydrated();
  const active = useGarage((s) => s.active);

  if (!hydrated) {
    return <div className="h-24 border border-steel bg-surface" aria-hidden />;
  }

  if (!active) {
    return (
      <div className="border border-steel bg-surface p-5">
        <p className="flex items-center gap-2 text-sm font-medium text-chrome">
          <Car className="size-4 text-chrome-dim" aria-hidden />
          Check this fits your vehicle
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-chrome-dim">
          Select it once and we will verify every part against it from here on.
        </p>
        <FitmentSelect compact className="mt-4" />
      </div>
    );
  }

  const fits = fitsVehicle(part.fits, active);

  return (
    <div
      className={cn(
        "border p-5",
        fits ? "border-amber/40 bg-amber/[0.06]" : "border-steel bg-surface",
      )}
    >
      <p
        className={cn(
          "flex items-center gap-2 text-sm font-semibold",
          fits ? "text-amber" : "text-chrome",
        )}
      >
        {fits ? (
          <Check className="size-4 shrink-0" aria-hidden />
        ) : (
          <CircleAlert className="size-4 shrink-0 text-chrome-dim" aria-hidden />
        )}
        {fits ? "Confirmed fit" : "Not verified for this vehicle"}
      </p>

      <p className="mt-1.5 text-xs leading-relaxed text-chrome-dim">
        {fits ? (
          <>
            This part is validated for your{" "}
            <span className="text-chrome">{formatVehicle(active)}</span>.
          </>
        ) : (
          <>
            We have no fitment record for a{" "}
            <span className="text-chrome">{formatVehicle(active)}</span>. It may still fit, but we
            will not claim it does.
          </>
        )}
      </p>

      <details className="mt-4">
        <summary className="spec cursor-pointer text-chrome-dim transition-colors hover:text-chrome">
          Full fitment table ({part.fits.length})
        </summary>
        <ul className="mt-3 space-y-1.5">
          {part.fits.map((f) => (
            <li key={`${f.make}-${f.model}`} className="flex justify-between gap-3 text-xs">
              <span className="text-chrome">
                {f.make} {f.model}
              </span>
              <span className="font-mono text-chrome-dim">
                {f.years[0]}-{f.years[1]}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
