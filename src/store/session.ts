"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * DEMO SESSION - NOT AUTHENTICATION.
 *
 * There is no server, no credential verification and no password storage. The
 * password field on the auth forms is validated for length and then discarded;
 * it is never placed in this store, never persisted and never transmitted.
 * Only a display name and email are kept, so the account pages have something
 * to render. Every screen that uses this is labelled as a demo in the UI.
 */

export type DemoUser = {
  name: string;
  email: string;
};

type SessionState = {
  user: DemoUser | null;
  signIn: (user: DemoUser) => void;
  signOut: () => void;
};

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      user: null,
      signIn: (user) => set({ user: { name: user.name, email: user.email } }),
      signOut: () => set({ user: null }),
    }),
    { name: "north-star-demo-session" },
  ),
);

export function nameFromEmail(email: string): string {
  const handle = email.split("@")[0] ?? "Driver";
  return handle
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
