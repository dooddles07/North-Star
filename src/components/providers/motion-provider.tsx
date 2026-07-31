"use client";

import { LazyMotion, MotionConfig, domAnimation } from "motion/react";

/**
 * One motion authority for the whole app.
 * - reducedMotion="user" makes every transform/layout animation stand down
 *   when the OS asks, without a single check inside a component.
 * - LazyMotion + domAnimation keeps the feature bundle small; components use
 *   `m.*` from motion/react-m rather than `motion.*`.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
      <LazyMotion features={domAnimation} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}
