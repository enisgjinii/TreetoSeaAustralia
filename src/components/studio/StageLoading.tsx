"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useProgress } from "@react-three/drei";
import { easeSwell } from "@/lib/motion";

export function StageLoading({ subtle = false }: { subtle?: boolean }) {
  const { active, progress } = useProgress();
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (active || progress < 100) {
      setSettled(false);
      return;
    }
    const timer = window.setTimeout(() => setSettled(true), 650);
    return () => window.clearTimeout(timer);
  }, [active, progress]);

  return (
    <AnimatePresence>
      {!settled && (
        <motion.div
          key="stage-loading"
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: easeSwell }}
          className={`pointer-events-none absolute inset-0 z-20 grid place-items-center ${
            subtle ? "bg-transparent" : "bg-[color-mix(in_srgb,var(--stage-via)_45%,transparent)]"
          }`}
        >
          <div className="flex flex-col items-center gap-4">
            <div className="relative h-[120px] w-[38px]">
              <div className="absolute inset-0 rounded-full border border-[color-mix(in_srgb,var(--text)_16%,transparent)]" />
              <motion.div
                initial={{ opacity: 0, scaleY: 0.7 }}
                animate={{ opacity: [0.5, 0.9, 0.5], scaleY: [0.96, 1, 0.96] }}
                transition={{ duration: 2.4, ease: "easeInOut", repeat: Infinity }}
                className="absolute inset-[5px] origin-center rounded-full bg-[linear-gradient(180deg,color-mix(in_srgb,var(--timber)_26%,transparent),color-mix(in_srgb,var(--ocean)_16%,transparent))]"
              />
            </div>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="flex items-center gap-3 text-[9px] uppercase tracking-[0.22em] text-[var(--text-muted)]"
            >
              <span className="h-px w-8 bg-[var(--line-strong)]" />
              Shaping the board
              <span className="h-px w-8 bg-[var(--line-strong)]" />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
