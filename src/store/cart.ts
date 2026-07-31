"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Part } from "@/lib/catalog";

export type CartLine = {
  partId: string;
  slug: string;
  name: string;
  brand: string;
  sku: string;
  price: number;
  image: string;
  qty: number;
};

type CartState = {
  lines: CartLine[];
  open: boolean;
  add: (part: Part, qty?: number) => void;
  remove: (partId: string) => void;
  setQty: (partId: string, qty: number) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,

      add: (part, qty = 1) =>
        set((state) => {
          const existing = state.lines.find((l) => l.partId === part.id);
          const lines = existing
            ? state.lines.map((l) => (l.partId === part.id ? { ...l, qty: l.qty + qty } : l))
            : [
                ...state.lines,
                {
                  partId: part.id,
                  slug: part.slug,
                  name: part.name,
                  brand: part.brand,
                  sku: part.sku,
                  price: part.price,
                  image: part.images[0],
                  qty,
                },
              ];
          return { lines, open: true };
        }),

      remove: (partId) => set((state) => ({ lines: state.lines.filter((l) => l.partId !== partId) })),

      setQty: (partId, qty) =>
        set((state) => ({
          lines:
            qty <= 0
              ? state.lines.filter((l) => l.partId !== partId)
              : state.lines.map((l) => (l.partId === partId ? { ...l, qty } : l)),
        })),

      clear: () => set({ lines: [] }),
      setOpen: (open) => set({ open }),
    }),
    {
      name: "north-star-cart",
      partialize: (state) => ({ lines: state.lines }),
    },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((n, l) => n + l.price * l.qty, 0);

export const SHIPPING_THRESHOLD = 250;

export function cartTotals(lines: CartLine[]) {
  const subtotal = cartSubtotal(lines);
  const shipping = subtotal === 0 || subtotal >= SHIPPING_THRESHOLD ? 0 : 24;
  const tax = Math.round(subtotal * 0.08);
  return { subtotal, shipping, tax, total: subtotal + shipping + tax };
}
