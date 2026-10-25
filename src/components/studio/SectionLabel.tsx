"use client";

import { motion } from "motion/react";

/**
 * The small centred caption that opens each section of the studio rail. It
 * eases up into place as its section arrives, so the rail reads top to bottom.
 */
export function SectionLabel({ children, delay = 0 }: { children: string; delay?: number }) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 6, letterSpacing: "0.3em" }}
      animate={{ opacity: 1, y: 0, letterSpacing: "0.16em" }}
      transition={{ type: "spring", stiffness: 240, damping: 26, delay }}
      className="pointer-events-auto text-center text-[9px] font-medium uppercase text-[var(--text-muted)]"
    >
      {children}
    </motion.p>
  );
}
