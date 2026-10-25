"use client";

import { AnimatePresence, motion } from "motion/react";
import type { BoardConfig } from "@/features/surfboard/types";
import { BOARD_PRESETS } from "@/features/surfboard/presets/boards";
import { transitionBase } from "@/lib/motion";

export function StageIntro({ config }: { config: BoardConfig }) {
  const preset = BOARD_PRESETS[config.board];

  return (
    <div className="pointer-events-none absolute left-5 top-4 z-20 max-w-[320px] sm:left-8 sm:top-6 lg:left-[88px] lg:top-8 lg:max-w-[440px]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.h1
          key={preset.id}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ ...transitionBase, duration: 0.5 }}
          className="text-[clamp(2.125rem,4.4vw,4.4rem)] font-semibold leading-[0.9] tracking-[-0.055em] text-[var(--text)]"
        >
          {preset.name}
        </motion.h1>
      </AnimatePresence>
    </div>
  );
}
