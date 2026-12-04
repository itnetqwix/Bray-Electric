import type { Transition, Variants } from "motion/react";

/** One easing curve and one set of durations so every animation feels like the same system. */
export const EASE = [0.22, 1, 0.36, 1] as const;

export const DURATION = {
  fast: 0.2,
  base: 0.35,
  slow: 0.6,
} as const;

export const SPRING = { type: "spring", stiffness: 420, damping: 34, mass: 0.8 } as const satisfies Transition;

export const SPRING_SOFT = { type: "spring", stiffness: 260, damping: 30 } as const satisfies Transition;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE } },
};

export const staggerParent = (stagger = 0.08, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren } },
});

/** Viewport options shared by every on-scroll animation. */
export const VIEWPORT = { once: true, margin: "0px 0px -10% 0px" } as const;
