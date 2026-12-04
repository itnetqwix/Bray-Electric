"use client";

import { motion, type Variants } from "motion/react";
import { DURATION, EASE } from "@/lib/motion";

// Above-the-fold: never fully transparent, so the LCP text is painted from the first frame.
const parent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};
const item: Variants = {
  hidden: { opacity: 0.35, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE } },
};
const fromRight: Variants = {
  hidden: { opacity: 0.35, x: 28, y: 8 },
  show: { opacity: 1, x: 0, y: 0, transition: { duration: 0.75, ease: EASE, delay: 0.25 } },
};

export function HeroStagger({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={parent} initial="hidden" animate="show">
      {children}
    </motion.div>
  );
}

export function HeroItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={item}>
      {children}
    </motion.div>
  );
}

export function HeroSide({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={fromRight} initial="hidden" animate="show">
      {children}
    </motion.div>
  );
}
