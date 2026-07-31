"use client";

import { LogoMarquee, type MarqueeItem } from "@/components/ui/logo-marquee";
import { PARTS } from "@/lib/catalog";

const ITEMS: MarqueeItem[] = [
  { id: "1", label: "Northbound", meta: "OEM+" },
  { id: "2", label: "Meridian", meta: "Motorsport" },
  { id: "3", label: "North Star", meta: "In-house" },
  { id: "4", label: "Fitment verified", meta: `${PARTS.length} SKUs` },
  { id: "5", label: "Free shipping", meta: "Over $250" },
  { id: "6", label: "3-year warranty", meta: "Suspension" },
  { id: "7", label: "Dyno-tested", meta: "Same day" },
];

export function DropMarquee() {
  return (
    <div className="border-y border-steel bg-surface/40">
      <LogoMarquee items={ITEMS} label="Brands and guarantees" speed={38} />
    </div>
  );
}
