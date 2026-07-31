"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useMotionValueEvent, useScroll } from "motion/react";

import { Logo } from "./logo";
import { CommandSearch } from "./command-search";
import { ActiveVehicleChip, useHydrated } from "@/components/fitment/active-vehicle";
import { FitmentSelect } from "@/components/fitment/fitment-select";
import { CATEGORIES } from "@/lib/catalog";
import { cartCount, useCart } from "@/store/cart";
import { useSession } from "@/store/session";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/shop", label: "Shop" },
  { href: "/shop?sort=newest", label: "New" },
  { href: "/account", label: "Garage" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const hydrated = useHydrated();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [fitOpen, setFitOpen] = useState(false);

  const lines = useCart((s) => s.lines);
  const setCartOpen = useCart((s) => s.setOpen);
  const user = useSession((s) => s.user);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  const count = hydrated ? cartCount(lines) : 0;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:border focus:border-signal focus:bg-carbon focus:px-4 focus:py-2 focus:text-sm focus:text-chrome"
      >
        Skip to content
      </a>

      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-300",
          scrolled ? "border-b border-steel bg-carbon/85 backdrop-blur-md" : "border-b border-transparent",
        )}
      >
        <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-4 px-4 sm:px-6 lg:px-10">
          <Logo />

          <nav aria-label="Primary" className="ml-6 hidden items-center gap-1 lg:flex">
            {CATEGORIES.slice(0, 4).map((c) => (
              <Link
                key={c.slug}
                href={`/shop?category=${c.slug}`}
                className="px-3 py-2 text-sm text-chrome-dim transition-colors hover:text-chrome"
              >
                {c.label}
              </Link>
            ))}
            {NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "px-3 py-2 text-sm transition-colors hover:text-chrome",
                  pathname === item.href ? "text-chrome" : "text-chrome-dim",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <ActiveVehicleChip className="mr-2 hidden xl:inline-flex" />

            <button
              type="button"
              onClick={() => setFitOpen((v) => !v)}
              aria-expanded={fitOpen}
              className="mr-1 hidden h-10 items-center border border-steel px-3 text-xs font-semibold uppercase tracking-wider text-chrome transition-colors hover:border-signal sm:inline-flex"
            >
              Find my parts
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search parts"
              className="grid size-11 place-items-center text-chrome-dim transition-colors hover:text-chrome"
            >
              <Search className="size-5" />
            </button>

            <Link
              href={user ? "/account" : "/login"}
              aria-label={user ? "Account" : "Sign in"}
              className="grid size-11 place-items-center text-chrome-dim transition-colors hover:text-chrome"
            >
              <User className="size-5" />
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
              className="relative grid size-11 place-items-center text-chrome-dim transition-colors hover:text-chrome"
            >
              <ShoppingBag className="size-5" />
              {count > 0 ? (
                <span className="absolute right-1 top-1 grid min-w-4 place-items-center bg-signal px-1 font-mono text-[10px] font-bold leading-4 text-white">
                  {count}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="grid size-11 place-items-center text-chrome-dim transition-colors hover:text-chrome lg:hidden"
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Fitment drop-down */}
        {fitOpen ? (
          <div className="border-t border-steel bg-surface/95 backdrop-blur-md">
            <div className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6 lg:px-10">
              <p className="spec mb-3">Select your vehicle - we will filter everything to it</p>
              <FitmentSelect compact onDone={() => setFitOpen(false)} />
            </div>
          </div>
        ) : null}

        {/* Mobile nav */}
        {menuOpen ? (
          <div className="border-t border-steel bg-carbon lg:hidden">
            <nav aria-label="Mobile" className="mx-auto max-w-[1600px] px-4 py-4 sm:px-6">
              <ActiveVehicleChip className="mb-4" />
              <ul className="grid gap-1">
                {CATEGORIES.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/shop?category=${c.slug}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex h-12 items-center justify-between border-b border-steel/60 text-sm text-chrome"
                    >
                      {c.label}
                      <span className="spec">{c.blurb}</span>
                    </Link>
                  </li>
                ))}
                {NAV.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex h-12 items-center text-sm text-chrome"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        ) : null}
      </header>

      <CommandSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
