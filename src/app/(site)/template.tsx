"use client";

import { motion } from "motion/react";
import { DURATION, EASE } from "@/lib/motion";

/** Re-mounts on every navigation: a short, never-blank transition between pages. */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0.88, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.base, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
