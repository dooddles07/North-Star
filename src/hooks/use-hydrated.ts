"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * false on the server and during the first client render, true afterwards.
 * Use it to gate anything that would otherwise render differently on the
 * server than on the client - persisted stores, media queries, window sizes.
 */
export function useHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
