"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type WishlistState = {
  ids: string[];
  toggle: (partId: string) => void;
  has: (partId: string) => boolean;
};

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (partId) =>
        set((state) => ({
          ids: state.ids.includes(partId)
            ? state.ids.filter((id) => id !== partId)
            : [...state.ids, partId],
        })),
      has: (partId) => get().ids.includes(partId),
    }),
    { name: "north-star-wishlist" },
  ),
);
