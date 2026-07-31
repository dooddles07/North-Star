"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Loader2 } from "lucide-react";

import { MAKES, modelsFor, yearsFor } from "@/lib/vehicles";
import { useGarage } from "@/store/garage";
import { cn } from "@/lib/utils";

/**
 * Year/Make/Model selector. Picking a vehicle writes it to the garage, which
 * every fitment check on the site reads from. Cascading: choosing a make
 * resets model and year so an impossible combination can never be submitted.
 */
export function FitmentSelect({
  onDone,
  compact = false,
  className,
}: {
  onDone?: () => void;
  compact?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const addVehicle = useGarage((s) => s.addVehicle);

  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [busy, setBusy] = useState(false);

  const models = make ? modelsFor(make) : [];
  const years = make && model ? yearsFor(make, model) : [];
  const ready = Boolean(make && model && year);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    addVehicle({ year: Number(year), make, model });
    onDone?.();
    router.push("/shop?fit=1");
  };

  const field = cn(
    "h-12 w-full appearance-none border border-steel bg-carbon px-3 pr-8 text-sm text-chrome",
    "transition-colors hover:border-steel-bright focus:border-signal focus:outline-none",
    "disabled:cursor-not-allowed disabled:text-chrome-dim disabled:opacity-50",
  );

  return (
    <form
      onSubmit={submit}
      className={cn(
        "grid gap-2",
        compact ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
        className,
      )}
    >
      <div className="relative">
        <label htmlFor="fit-make" className="spec mb-1.5 block">
          Make
        </label>
        <select
          id="fit-make"
          value={make}
          onChange={(e) => {
            setMake(e.target.value);
            setModel("");
            setYear("");
          }}
          className={field}
        >
          <option value="">Select make</option>
          {MAKES.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div className="relative">
        <label htmlFor="fit-model" className="spec mb-1.5 block">
          Model
        </label>
        <select
          id="fit-model"
          value={model}
          disabled={!make}
          onChange={(e) => {
            setModel(e.target.value);
            setYear("");
          }}
          className={field}
        >
          <option value="">{make ? "Select model" : "Choose a make first"}</option>
          {models.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div className="relative">
        <label htmlFor="fit-year" className="spec mb-1.5 block">
          Year
        </label>
        <select
          id="fit-year"
          value={year}
          disabled={!model}
          onChange={(e) => setYear(e.target.value)}
          className={field}
        >
          <option value="">{model ? "Select year" : "Choose a model first"}</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-end">
        <button
          type="submit"
          disabled={!ready || busy}
          className={cn(
            "group flex h-12 w-full items-center justify-center gap-2 border text-sm font-semibold uppercase tracking-wider transition-colors duration-200",
            ready
              ? "border-signal bg-signal text-white hover:bg-signal-hot"
              : "cursor-not-allowed border-steel bg-surface text-chrome-dim",
          )}
        >
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
          Find parts
          {!busy ? (
            <ChevronRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden
            />
          ) : null}
        </button>
      </div>
    </form>
  );
}
