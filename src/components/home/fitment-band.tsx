"use client";

import { FitmentSelect } from "@/components/fitment/fitment-select";
import { ActiveVehicleChip } from "@/components/fitment/active-vehicle";
import { Reveal } from "@/components/motion/reveal";

export function FitmentBand() {
  return (
    <section id="fitment" className="relative border-y border-steel bg-surface">
      <div className="grid-lines absolute inset-0 opacity-40" aria-hidden />

      <div className="relative mx-auto max-w-[1600px] px-4 py-14 sm:px-6 lg:px-10">
        <Reveal className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-md">
            <p className="spec mb-3 text-signal-hot">Step 01</p>
            <h2 className="heading-tight text-3xl font-bold text-chrome sm:text-4xl">
              What are you working on?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-chrome-dim">
              Pick it once. We keep it in your garage and check every part against it from here on.
            </p>
            <ActiveVehicleChip className="mt-5" />
          </div>

          <FitmentSelect className="w-full lg:max-w-2xl" />
        </Reveal>
      </div>
    </section>
  );
}
