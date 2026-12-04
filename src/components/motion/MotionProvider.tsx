"use client";

import { MotionConfig } from "motion/react";

/** Single switch for prefers-reduced-motion: transform animations are dropped, opacity stays. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
