"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import type { BoardConfig } from "@/features/surfboard/types";
import { BOARD_PRESETS } from "@/features/surfboard/presets/boards";
import { easeSettle, easeSwell } from "@/lib/motion";

/**
 * The name is painted under the canvas, so it can grow out of the board itself:
 * the old outline sinks back into the model, then the new name peels off the
 * deck and rises to its corner while the board turns.
 */
export function StageIntro({ config }: { config: BoardConfig }) {
  const preset = BOARD_PRESETS[config.board];
  const anchorRef = useRef<HTMLDivElement>(null);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const anchor = anchorRef.current;
    const stage = anchor?.closest<HTMLElement>(".stage-frame");
    if (!anchor || !stage) return;

    const measure = () => {
      const home = anchor.getBoundingClientRect();
      const frame = stage.getBoundingClientRect();
      setOrigin({
        x: frame.left + frame.width / 2 - home.left,
        y: frame.top + frame.height / 2 - home.top,
      });
    };

    measure();
    window.addEventListener("resize", measure);
    document.addEventListener("fullscreenchange", measure);
    return () => {
      window.removeEventListener("resize", measure);
      document.removeEventListener("fullscreenchange", measure);
    };
  }, []);

  const title: Variants = {
    hidden: {
      opacity: 0,
      x: origin.x,
      y: origin.y,
      scale: 0.16,
      rotateX: 38,
      rotateY: -12,
      rotate: -4,
      filter: "blur(12px)",
    },
    show: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      rotateX: 0,
      rotateY: 0,
      rotate: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.82,
        ease: easeSwell,
        // Clear the focus early so the name is readable on its way out.
        filter: { duration: 0.42, ease: easeSettle },
        opacity: { duration: 0.3 },
      },
    },
    exit: {
      opacity: 0,
      x: origin.x * 0.94,
      y: origin.y * 0.94,
      scale: 0.2,
      rotateX: 26,
      rotateY: -8,
      rotate: -3,
      filter: "blur(10px)",
      transition: { duration: 0.24, ease: easeSettle },
    },
  };

  return (
    <div
      ref={anchorRef}
      style={{ perspective: 1200 }}
      className="pointer-events-none absolute left-5 top-4 z-0 max-w-[320px] sm:left-8 sm:top-6 lg:left-5 lg:top-5 lg:max-w-[380px]"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.h1
          key={preset.id}
          variants={title}
          initial="hidden"
          animate="show"
          exit="exit"
          style={{ transformOrigin: "0% 0%", transformStyle: "preserve-3d" }}
          className="text-[clamp(2.125rem,4.4vw,4.4rem)] font-semibold leading-[0.9] tracking-[-0.055em] text-[var(--text)]"
        >
          {preset.name}
        </motion.h1>
      </AnimatePresence>
    </div>
  );
}
