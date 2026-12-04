"use client";

import { motion } from "motion/react";
import { DURATION, EASE, VIEWPORT } from "@/lib/motion";

type Tag = "div" | "li" | "article" | "section" | "p" | "span";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number; // ms
  y?: number;
  as?: Tag;
}

/** Fades and rises into view once. Not for above-the-fold LCP content. */
export function Reveal({ children, className, delay = 0, y = 20, as = "div" }: RevealProps) {
  const M = motion[as] as typeof motion.div;
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: DURATION.slow, ease: EASE, delay: delay / 1000 }}
    >
      {children}
    </M>
  );
}
