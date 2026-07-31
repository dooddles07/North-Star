"use client";

import Image from "next/image";
import Link from "next/link";
import { m } from "motion/react";
import { ArrowUpRight } from "lucide-react";

import { CATEGORIES } from "@/lib/catalog";
import { photo, type PhotoKey } from "@/lib/images";
import { RevealGroup, revealItem } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/** Deliberately uneven grid - the two lead categories get the large cells. */
const SPAN = [
  "sm:col-span-2 sm:row-span-2",
  "sm:col-span-2",
  "sm:col-span-1",
  "sm:col-span-1",
  "sm:col-span-2",
  "sm:col-span-2",
];

export function CategoryBento() {
  return (
    <section className="mx-auto max-w-[1600px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="spec mb-3 text-signal-hot">Step 02</p>
          <h2 className="heading-tight text-3xl font-bold text-chrome sm:text-4xl lg:text-5xl">
            Six systems. One catalogue.
          </h2>
        </div>
        <Link
          href="/shop"
          className="spec flex items-center gap-1.5 text-chrome transition-colors hover:text-signal-hot"
        >
          All parts
          <ArrowUpRight className="size-3.5" aria-hidden />
        </Link>
      </div>

      <RevealGroup className="grid auto-rows-[13rem] grid-cols-1 gap-3 sm:grid-cols-4">
        {CATEGORIES.map((c, i) => (
          <m.div key={c.slug} variants={revealItem} className={cn(SPAN[i], "min-w-0")}>
            <Link
              href={`/shop?category=${c.slug}`}
              className="group relative flex h-full flex-col justify-end overflow-hidden border border-steel bg-surface p-5 transition-colors duration-300 hover:border-signal"
            >
              <Image
                src={photo(c.photo as PhotoKey, 1200, 900)}
                alt=""
                fill
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover opacity-45 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:opacity-60"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-carbon via-carbon/50 to-transparent"
              />

              <div className="relative flex items-end justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-chrome">{c.label}</h3>
                  <p className="mt-1.5 text-xs text-chrome-dim">{c.blurb}</p>
                </div>
                <ArrowUpRight
                  className="size-5 shrink-0 text-chrome-dim transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal-hot"
                  aria-hidden
                />
              </div>

              {/* Hairline sweep on hover. */}
              <span
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-signal transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
              />
            </Link>
          </m.div>
        ))}
      </RevealGroup>
    </section>
  );
}
