"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { ProductCard } from "@/components/shop/product-card";
import { featuredParts } from "@/lib/catalog";
import { Reveal } from "@/components/motion/reveal";

export function FeaturedRail() {
  const parts = featuredParts(8);

  return (
    <section className="border-t border-steel py-20 lg:py-28">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="spec mb-3 text-signal-hot">Step 03</p>
            <h2 className="heading-tight text-3xl font-bold text-chrome sm:text-4xl lg:text-5xl">
              Moving fastest this month
            </h2>
          </div>
          <Link
            href="/shop"
            className="spec flex items-center gap-1.5 text-chrome transition-colors hover:text-signal-hot"
          >
            View all
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        </Reveal>
      </div>

      {/* Snapping horizontal rail - scrolls inside itself, page never does. */}
      <div className="mask-edges overflow-x-auto pb-4">
        <ul className="flex w-max snap-x snap-mandatory gap-3 px-4 sm:px-6 lg:px-10">
          {parts.map((part) => (
            <li key={part.id} className="w-[min(78vw,20rem)] shrink-0 snap-start">
              <ProductCard part={part} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
