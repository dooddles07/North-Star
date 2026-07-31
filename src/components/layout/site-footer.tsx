import Link from "next/link";
import { StarMark } from "./logo";
import { CATEGORIES } from "@/lib/catalog";

const COLUMNS = [
  {
    title: "Shop",
    links: CATEGORIES.map((c) => ({ label: c.label, href: `/shop?category=${c.slug}` })),
  },
  {
    title: "Account",
    links: [
      { label: "My garage", href: "/account" },
      { label: "Orders", href: "/account" },
      { label: "Wishlist", href: "/account" },
      { label: "Sign in", href: "/login" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Fitment guarantee", href: "/shop" },
      { label: "Shipping", href: "/shop" },
      { label: "Returns", href: "/shop" },
      { label: "Contact", href: "/shop" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-steel bg-carbon">
      <div className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div>
            <div className="flex items-center gap-2.5">
              <StarMark className="size-5 text-signal" />
              <span className="font-display text-sm font-bold text-chrome">North Star</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-chrome-dim">
              Precision-fit performance and OEM parts. Every listing is validated against a real
              fitment table before it reaches your cart.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h2 className="spec mb-4 text-chrome">{col.title}</h2>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-chrome-dim transition-colors hover:text-chrome"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-steel pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="spec">&copy; {new Date().getFullYear()} North Star Performance</p>
          <p className="spec text-chrome-dim">
            Demo storefront - no real orders, payments or accounts
          </p>
        </div>
      </div>

      {/* Oversized wordmark, cropped by the section edge. */}
      <div aria-hidden className="pointer-events-none select-none overflow-hidden">
        <p className="font-display translate-y-[22%] whitespace-nowrap text-center text-[18vw] font-bold leading-none text-chrome/[0.035]">
          North Star
        </p>
      </div>
    </footer>
  );
}
