"use client";

/**
 * Adapted from 21st.dev - ddoemonn/logo-marquee.
 * Physics-based infinite marquee: eases to a stop on hover/focus rather than
 * snapping, keeps focused items scrolled into view, and degrades to a plain
 * horizontally-scrollable list under prefers-reduced-motion.
 * Palette rebound to the North Star tokens.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useIsomorphicLayoutEffect, useReducedMotion } from "motion/react";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

const RAMP = 0.19;
const SETTLE = 0.16;
const MAX_COPIES = 14;

export type MarqueeDirection = "left" | "right";

function fold(x: number, loop: number) {
  const m = x % loop;
  return m > 0 ? m - loop : m;
}

function clamp(x: number, min: number, max: number) {
  return x < min ? min : x > max ? max : x;
}

function useLogoMarquee({
  speed = 44,
  direction = "left",
  gap = 40,
  paused = false,
}: {
  speed?: number;
  direction?: MarqueeDirection;
  gap?: number;
  paused?: boolean;
} = {}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLUListElement>(null);

  const [copies, setCopies] = useState(4);
  const [held, setHeld] = useState(false);
  // Without IntersectionObserver there is nothing to wait for - start visible.
  const [near, setNear] = useState(() => typeof IntersectionObserver === "undefined");

  // The server cannot know the motion preference. Stay on the animated markup
  // until after hydration, then switch - otherwise tabIndex/aria-hidden/overflow
  // differ between server and client and hydration fails.
  const prefersReduced = useReducedMotion() === true;
  const hydrated = useHydrated();
  const reduced = hydrated && prefersReduced;
  const stopped = held || paused;

  const reducedRef = useRef(reduced);
  const movingRef = useRef(false);
  const moving = !stopped && !reduced;

  // Mirror render state into refs for the rAF loop, which must not re-subscribe.
  useEffect(() => {
    reducedRef.current = reduced;
    movingRef.current = moving;
  }, [reduced, moving]);

  const offset = useRef(0);
  const nudge = useRef(0);
  const rate = useRef(0);
  const span = useRef(0);

  const paint = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const x = reducedRef.current ? 0 : offset.current - span.current;
    track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
  }, []);

  useIsomorphicLayoutEffect(() => {
    const viewport = viewportRef.current;
    const group = groupRef.current;
    if (!viewport || !group) return;

    const measure = () => {
      const width = group.getBoundingClientRect().width;
      const loop = width > 0 ? width + gap : 0;
      const room = viewport.getBoundingClientRect().width;
      span.current = loop;
      offset.current = loop > 0 ? clamp(offset.current, -loop, loop) : 0;
      paint();

      const next = reduced || loop <= 0 ? 4 : clamp(Math.ceil(room / loop) + 3, 4, MAX_COPIES);
      setCopies((prev) => (prev === next ? prev : next));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(group);
    return () => observer.disconnect();
  }, [gap, paint, reduced]);

  // Only burn frames while the strip is actually near the viewport.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (entry) setNear(entry.isIntersecting);
      },
      { rootMargin: "96px" },
    );
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !near) return;

    let frame = 0;
    let last = 0;
    const sign = direction === "right" ? 1 : -1;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;

      const loop = span.current;
      if (loop <= 0) return;

      rate.current += ((movingRef.current ? 1 : 0) - rate.current) * (1 - Math.exp(-dt / RAMP));

      const pull = nudge.current * (1 - Math.exp(-dt / SETTLE));
      nudge.current -= pull;

      let x = offset.current + sign * speed * rate.current * dt + pull;
      if (rate.current > 0.002 && Math.abs(nudge.current) < 0.25) {
        nudge.current = 0;
        x = fold(x, loop);
      } else {
        x = clamp(x, -loop, loop);
      }

      offset.current = x;
      paint();
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced, near, speed, direction, paint]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const pin = () => {
      if (reducedRef.current) return;
      if (viewport.scrollLeft !== 0) viewport.scrollLeft = 0;
      if (viewport.scrollTop !== 0) viewport.scrollTop = 0;
    };
    viewport.addEventListener("scroll", pin, { passive: true });
    return () => viewport.removeEventListener("scroll", pin);
  }, []);

  useEffect(() => {
    const release = () => setHeld(false);
    window.addEventListener("blur", release);
    return () => window.removeEventListener("blur", release);
  }, []);

  const reveal = useCallback((node: HTMLElement) => {
    const viewport = viewportRef.current;
    const loop = span.current;
    if (!viewport || reducedRef.current || loop <= 0) return;
    if (node === viewport) return;

    const view = viewport.getBoundingClientRect();
    const box = node.getBoundingClientRect();
    const pad = 12;

    let delta = 0;
    if (box.left < view.left + pad) delta = view.left + pad - box.left;
    else if (box.right > view.right - pad) delta = view.right - pad - box.right;
    if (delta === 0) return;

    const target = clamp(offset.current + nudge.current + delta, -loop, loop);
    nudge.current = target - offset.current;
  }, []);

  const bind = {
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType !== "touch") setHeld(true);
    },
    onPointerDown: () => setHeld(true),
    onPointerUp: (e: React.PointerEvent) => {
      if (e.pointerType === "touch") setHeld(false);
    },
    onPointerCancel: () => setHeld(false),
    onPointerLeave: () => setHeld(false),
    onFocus: (e: React.FocusEvent) => {
      setHeld(true);
      reveal(e.target as HTMLElement);
    },
    onBlur: () => setHeld(false),
  };

  return { viewportRef, trackRef, groupRef, copies, reduced, bind };
}

export type MarqueeItem = {
  id: string;
  label: string;
  href?: string;
  meta?: string;
};

const FACE =
  "inline-flex h-12 shrink-0 items-center gap-3 whitespace-nowrap px-4 font-display text-sm text-chrome-dim";

const HIT =
  "outline-none transition-colors duration-150 hover:text-chrome focus-visible:text-chrome focus-visible:shadow-[inset_0_0_0_1px_var(--signal)]";

export function LogoMarquee({
  items,
  label = "Brands",
  speed = 44,
  direction = "left",
  gap = 0,
  paused = false,
  className,
}: {
  items: MarqueeItem[];
  label?: string;
  speed?: number;
  direction?: MarqueeDirection;
  gap?: number;
  paused?: boolean;
  className?: string;
}) {
  const { viewportRef, trackRef, groupRef, copies, reduced, bind } = useLogoMarquee({
    speed,
    direction,
    gap,
    paused,
  });

  const groups = reduced ? 1 : copies;
  const live = reduced ? 0 : 1;

  const body = (item: MarqueeItem) => (
    <>
      <span>{item.label}</span>
      {item.meta ? <span className="spec text-chrome-dim">{item.meta}</span> : null}
    </>
  );

  return (
    <section
      aria-label={label}
      className={cn("relative isolate w-full min-w-0 max-w-full overflow-hidden", className)}
      {...bind}
    >
      <div
        ref={viewportRef}
        tabIndex={reduced ? 0 : undefined}
        style={{ overflowX: reduced ? "auto" : "hidden" }}
        className="overflow-y-hidden outline-none"
      >
        <div ref={trackRef} style={{ gap, willChange: "transform" }} className="flex w-max items-center">
          {Array.from({ length: groups }, (_, copy) => (
            <ul
              key={copy}
              ref={copy === live ? groupRef : undefined}
              aria-hidden={copy === live ? undefined : true}
              style={{ gap }}
              className="flex w-max items-center"
            >
              {items.map((item) => (
                <li key={item.id} className="shrink-0 border-r border-steel/60">
                  {copy !== live ? (
                    <span className={FACE}>{body(item)}</span>
                  ) : item.href ? (
                    <a href={item.href} className={cn(FACE, HIT)}>
                      {body(item)}
                    </a>
                  ) : (
                    <span className={FACE}>{body(item)}</span>
                  )}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-carbon to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-carbon to-transparent"
      />
    </section>
  );
}
