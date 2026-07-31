"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { m, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";

import { photo } from "@/lib/images";
import { useHydrated } from "@/hooks/use-hydrated";

/** Plate is sized `min(86vw, 46rem)` at 16:9 - mirror that to find the cover scale. */
function plateWidth(vw: number) {
  return Math.min(vw * 0.86, 736);
}

function coverScale(vw: number, vh: number) {
  const w = plateWidth(vw);
  const h = (w * 9) / 16;
  if (w <= 0 || h <= 0) return 1.4;
  return Math.max(vw / w, vh / h) * 1.04;
}

/** Narrow viewports have less width to spare, so the plate starts closer to full. */
function startScale(vw: number) {
  return vw < 640 ? 0.96 : 0.82;
}

/**
 * Scroll-linked cinematic hero. A tall section with a sticky stage: the plate
 * scales up and the two title halves part sideways as you scroll through it.
 * Under prefers-reduced-motion the whole thing renders as a static composition.
 */
export function HeroScrub() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const hydrated = useHydrated();
  const isStatic = hydrated && reduced === true;
  const [size, setSize] = useState({ start: 0.82, immerse: 1.4 });

  useEffect(() => {
    const measure = () =>
      setSize({
        start: startScale(window.innerWidth),
        immerse: coverScale(window.innerWidth, window.innerHeight),
      });
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const eased = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });

  const plateScale = useTransform(eased, [0, 0.55, 1], [size.start, size.immerse, size.immerse]);
  const plateRadius = useTransform(eased, [0, 0.55], [4, 0]);
  const imageScale = useTransform(eased, [0, 1], [1.25, 1]);
  const topX = useTransform(eased, [0, 0.5], ["0%", "-58%"]);
  const bottomX = useTransform(eased, [0, 0.5], ["0%", "58%"]);
  const titleOpacity = useTransform(eased, [0.35, 0.6], [1, 0]);
  const overlayOpacity = useTransform(eased, [0.3, 0.75], [0.15, 0.7]);
  const cueOpacity = useTransform(eased, [0, 0.12], [1, 0]);
  const copyOpacity = useTransform(eased, [0.55, 0.8], [0, 1]);

  // The server cannot know the user's motion preference, so both the server and
  // the first client render always produce the scroll variant. Only after
  // hydration may we swap to the static one - branching earlier would change
  // the tree between server and client and break hydration.
  if (isStatic) {
    return (
      <section
        ref={sectionRef}
        className="relative isolate flex min-h-[86svh] items-center overflow-hidden bg-carbon"
      >
        <Image
          src={photo("garageDark", 2000, 1200)}
          alt="Performance cars under low workshop lighting"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-40"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
          <HeroCopy />
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} className="relative h-[320svh] bg-carbon">
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden pt-16">
        <m.div
          aria-hidden
          style={{ opacity: overlayOpacity }}
          className="pointer-events-none absolute inset-0 z-20 bg-carbon"
        />

        <div className="pointer-events-none relative z-10 flex w-full flex-col items-center justify-center gap-[clamp(0.5rem,2vh,1.5rem)]">
          <m.h1
            style={{ x: topX, opacity: titleOpacity }}
            className="font-display heading-tight text-center text-[clamp(1.75rem,6vw,5rem)] font-bold text-chrome"
          >
            North
          </m.h1>

          <m.div
            style={{ scale: plateScale, borderRadius: plateRadius }}
            className="relative aspect-[16/9] w-[min(86vw,46rem)] overflow-hidden border border-steel will-change-transform"
          >
            <m.div style={{ scale: imageScale }} className="absolute inset-0">
              <Image
                src={photo("garageDark", 1800, 1013)}
                alt="Performance cars under low workshop lighting"
                fill
                priority
                sizes="80vw"
                className="object-cover"
              />
            </m.div>
            <div aria-hidden className="absolute inset-0 shadow-[inset_0_0_140px_rgba(0,0,0,0.75)]" />
          </m.div>

          <m.p
            style={{ x: bottomX, opacity: titleOpacity }}
            className="font-display heading-tight text-center text-[clamp(1.75rem,6vw,5rem)] font-bold text-chrome"
          >
            Star
          </m.p>
        </div>

        {/* Copy fades in as the plate takes over the frame. */}
        <div className="absolute inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[1600px] px-4 pb-16 sm:px-6 lg:px-10">
          <m.div style={{ opacity: copyOpacity }}>
            <HeroCopy />
          </m.div>
        </div>

        <m.div
          style={{ opacity: cueOpacity }}
          className="pointer-events-none absolute bottom-8 right-4 z-30 sm:right-6 lg:right-10"
        >
          <span className="spec flex items-center gap-2 text-chrome-dim">
            Scroll
            <ArrowDown className="size-3.5 animate-bounce" aria-hidden />
          </span>
        </m.div>
      </div>
    </section>
  );
}

function HeroCopy() {
  return (
    <div className="max-w-2xl">
      <p className="spec mb-4 text-signal-hot">Performance &amp; OEM - validated fitment</p>
      <h2 className="heading-tight text-4xl font-bold text-chrome sm:text-5xl lg:text-6xl">
        Parts that actually fit your car.
      </h2>
      <p className="mt-5 max-w-lg text-base leading-relaxed text-chrome-dim">
        Tell us what you drive once. Every listing, filter and cart line is then checked against a
        real fitment table - so you never guess at a part number again.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/shop"
          className="flex h-12 items-center border border-signal bg-signal px-7 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-signal-hot"
        >
          Shop all parts
        </Link>
        <Link
          href="#fitment"
          className="flex h-12 items-center border border-steel px-7 text-xs font-semibold uppercase tracking-wider text-chrome transition-colors hover:border-steel-bright"
        >
          Find my vehicle
        </Link>
      </div>
    </div>
  );
}
