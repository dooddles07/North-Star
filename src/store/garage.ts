"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Vehicle } from "@/lib/vehicles";

const key = (v: Vehicle) => `${v.year}-${v.make}-${v.model}`;

type GarageState = {
  vehicles: Vehicle[];
  /** The vehicle every fitment check on the site is measured against. */
  active: Vehicle | null;
  addVehicle: (v: Vehicle) => void;
  removeVehicle: (v: Vehicle) => void;
  setActive: (v: Vehicle | null) => void;
};

export const useGarage = create<GarageState>()(
  persist(
    (set) => ({
      vehicles: [],
      active: null,

      addVehicle: (v) =>
        set((state) => ({
          vehicles: state.vehicles.some((x) => key(x) === key(v)) ? state.vehicles : [...state.vehicles, v],
          active: v,
        })),

      removeVehicle: (v) =>
        set((state) => {
          const vehicles = state.vehicles.filter((x) => key(x) !== key(v));
          const active = state.active && key(state.active) === key(v) ? (vehicles[0] ?? null) : state.active;
          return { vehicles, active };
        }),

      setActive: (v) => set({ active: v }),
    }),
    { name: "north-star-garage" },
  ),
);

export const vehicleKey = key;
