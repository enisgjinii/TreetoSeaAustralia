"use client";

import { AnimatePresence, motion, type Variants } from "motion/react";
import type { BoardConfig } from "@/features/surfboard/types";
import { BOARD_PRESETS } from "@/features/surfboard/presets/boards";
import { easeSettle, easeSwell } from "@/lib/motion";

/**
 * The shape name is set oversized in the middle of the stage and painted under
 * the canvas, so the board is always in front of it. A shape change plays one
 * sequence: the old name steps back, the board turns, the new name is written
 * out letter by letter, then it recedes to a ghost so the product leads.
 */
const word: Variants = {
  hidden: { opacity: 1, scale: 0.74, y: "10%", filter: "blur(12px)" },
  show: {
    opacity: 0.1,
    scale: 1,
    y: "0%",
    filter: "blur(0px)",
    transition: {
      duration: 1.1,
      ease: easeSwell,
      // Hold full ink through the reveal, then step back behind the product.
      opacity: { delay: 2.4, duration: 1, ease: "easeInOut" },
      scale: { type: "spring", stiffness: 110, damping: 20, mass: 1.2 },
      filter: { duration: 0.6, ease: easeSettle },
      delayChildren: 0.06,
      staggerChildren: 0.045,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.94,
    y: "4%",
    filter: "blur(10px)",
    transition: { duration: 0.2, ease: easeSettle },
  },
};

const letter: Variants = {
  hidden: { opacity: 0, y: "30%", scale: 0.96 },
  show: {
    opacity: 1,
    y: "0%",
    scale: 1,
    transition: { type: "spring", stiffness: 190, damping: 26, mass: 0.9 },
  },
  exit: { opacity: 0, y: "16%", transition: { duration: 0.14, ease: easeSettle } },
};

export function StageIntro({ config }: { config: BoardConfig }) {
  const preset = BOARD_PRESETS[config.board];
  const wordmark = preset.shortName.toUpperCase();
  // Short names grow so the word always reaches past the board, long ones stay
  // inside the rails at roughly 70% of the stage.
  const fontSize = `clamp(3.5rem, ${Math.min(26, 131 / wordmark.length)}vw, 18rem)`;

  return (
    <div className="pointer-events-none absolute inset-0 z-0 grid place-items-center px-5">
      <AnimatePresence mode="wait" initial={false}>
        <motion.h1
          key={preset.id}
          aria-label={preset.name}
          variants={word}
          initial="hidden"
          animate="show"
          exit="exit"
          style={{ fontSize }}
          className="whitespace-nowrap text-center font-bold uppercase leading-[0.84] tracking-[-0.045em] text-[var(--text)]"
        >
          {wordmark.split("").map((character, index) => (
            <motion.span
              key={`${character}-${index}`}
              variants={letter}
              aria-hidden
              className="inline-block will-change-transform"
            >
              {character}
            </motion.span>
          ))}
        </motion.h1>
      </AnimatePresence>
    </div>
  );
}
