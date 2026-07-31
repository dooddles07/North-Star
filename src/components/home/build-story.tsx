"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { m, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";

import { photo } from "@/lib/images";
import { PARTS } from "@/lib/catalog";
import { useHydrated } from "@/hooks/use-hydrated";
import { Reveal } from "@/components/motion/reveal";

const STATS = [
  { value: PARTS.length, suffix: "", label: "SKUs in catalogue" },
  { value: 96, suffix: "%", label: "Fitment accuracy" },
  { value: 24, suffix: "h", label: "Dispatch window" },
  { value: 3, suffix: "yr", label: "Warranty standard" },
];

export function BuildStory() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const hydrated = useHydrated();
  // Server cannot know the motion preference - stay on the parallax range for
  // the first render, then settle. Scroll-linked style values are not covered
  // by MotionConfig's reducedMotion, so this has to be handled explicitly.
  const still = hydrated && reduced === true;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], still ? ["0%", "0%"] : ["-8%", "8%"]);

  return (
    <section ref={ref} className="relative overflow-hidden border-t border-steel">
      <div className="mx-auto grid max-w-[1600px] gap-0 lg:grid-cols-2">
        <div className="relative min-h-[24rem] overflow-hidden lg:min-h-[40rem]">
          <m.div style={{ y: imageY }} className="absolute inset-[-8%]">
            <Image
              src={photo("bodyInWhite", 1400, 1600)}
              alt="A bare chassis on an assembly line"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover opacity-70"
            />
          </m.div>
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-carbon/70 to-transparent" />
        </div>

        <div className="flex flex-col justify-center px-4 py-16 sm:px-6 lg:px-14 lg:py-24">
          <Reveal>
            <p className="spec mb-4 text-signal-hot">Why fitment first</p>
            <h2 className="heading-tight max-w-lg text-3xl font-bold text-chrome sm:text-4xl lg:text-5xl">
              A part number is a promise.
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-chrome-dim">
              Most returns in this trade are not faulty parts - they are parts that were never going
              to bolt on. So we built the catalogue around the fitment table instead of bolting one on
              afterwards. If a listing says it fits, it has a year range behind it.
            </p>
          </Reveal>

          <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8">
            {STATS.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 0.08}>
                <dt className="sr-only">{stat.label}</dt>
                <dd>
                  <Counter to={stat.value} suffix={stat.suffix} />
                  <span className="spec mt-2 block">{stat.label}</span>
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/**
 * Counts up once when scrolled into view; snaps to the final value if motion is
 * reduced. Writes textContent directly rather than holding the tween in state -
 * the DOM node is the external system here, and it avoids a render per frame.
 */
function Counter({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduced = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || !inView) return;

    if (reduced) {
      node.textContent = `${to}${suffix}`;
      return;
    }

    let frame = 0;
    const start = performance.now();
    const duration = 1100;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      // ease-out-expo
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      node.textContent = `${Math.round(eased * to)}${suffix}`;
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced, to, suffix]);

  return (
    <span ref={ref} className="font-mono text-4xl font-bold tabular-nums text-chrome lg:text-5xl">
      {`0${suffix}`}
    </span>
  );
}
