"use client";

import { motion } from "motion/react";
import { fadeUp, staggerParent, VIEWPORT } from "@/lib/motion";

type ParentTag = "div" | "ul" | "ol";
type ItemTag = "div" | "li" | "article";

export function Stagger({
  children,
  className,
  as = "div",
  gap = 0.08,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  as?: ParentTag;
  gap?: number;
  delay?: number;
}) {
  const M = motion[as] as typeof motion.div;
  return (
    <M
      className={className}
      variants={staggerParent(gap, delay)}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
    >
      {children}
    </M>
  );
}

export function StaggerItem({
  children,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: ItemTag;
}) {
  const M = motion[as] as typeof motion.div;
  return (
    <M className={className} variants={fadeUp}>
      {children}
    </M>
  );
}
