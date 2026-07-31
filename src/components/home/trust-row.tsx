"use client";

import Link from "next/link";
import { PackageCheck, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { m } from "motion/react";

import { RevealGroup, revealItem, Reveal } from "@/components/motion/reveal";

const ITEMS = [
  { icon: ShieldCheck, title: "Fitment guarantee", body: "Wrong fit on a verified listing ships back free." },
  { icon: Truck, title: "Free over $250", body: "Dispatched within 24 hours on stocked lines." },
  { icon: RotateCcw, title: "90-day returns", body: "Uninstalled parts, no restocking fee." },
  { icon: PackageCheck, title: "Real stock counts", body: "The number on the listing is the number on the shelf." },
];

export function TrustRow() {
  return (
    <section className="border-t border-steel bg-surface/40 py-16 lg:py-20">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
        <RevealGroup className="grid gap-px border border-steel bg-steel sm:grid-cols-2 lg:grid-cols-4">
          {ITEMS.map((item) => (
            <m.div key={item.title} variants={revealItem} className="bg-carbon p-6">
              <item.icon className="size-5 text-signal" aria-hidden />
              <h3 className="mt-4 text-sm font-semibold text-chrome">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-chrome-dim">{item.body}</p>
            </m.div>
          ))}
        </RevealGroup>

        <Reveal className="mt-14 flex flex-col items-start gap-5 border border-steel bg-carbon p-8 sm:flex-row sm:items-center sm:justify-between lg:p-12">
          <div>
            <h2 className="heading-tight text-2xl font-bold text-chrome sm:text-3xl">
              Know the part number already?
            </h2>
            <p className="mt-2 text-sm text-chrome-dim">
              Search by SKU, brand or system. Press
              <kbd className="mx-1.5 border border-steel px-1.5 py-0.5 font-mono text-[11px] text-chrome">
                Ctrl K
              </kbd>
              anywhere on the site.
            </p>
          </div>
          <Link
            href="/shop"
            className="flex h-12 shrink-0 items-center border border-signal bg-signal px-7 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-signal-hot"
          >
            Browse catalogue
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
