"use client";

import { motion } from "motion/react";
import { BOARD_LIST } from "@/features/surfboard/presets/boards";
import { useStudioStore } from "@/stores/studio-store";
import { cn } from "@/lib/utils";
import { BoardGlyph } from "./BoardGlyph";
import { TimberSwatches } from "./TimberSwatches";

/**
 * Shapes on top, timber below: the left rail is the board's identity, the right
 * rail is the camera. Everything else lives in the bottom bar.
 */
export function ShapeRail() {
  const config = useStudioStore((state) => state.config);
  const setBoard = useStudioStore((state) => state.setBoard);
  const setTimber = useStudioStore((state) => state.setTimber);

  return (
    <div className="pointer-events-none absolute inset-y-0 left-3 z-30 hidden items-center lg:left-5 lg:flex">
      <motion.div
        initial={{ opacity: 0, x: -18 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 26, delay: 0.3 }}
        className="glass pointer-events-auto flex flex-col items-center gap-1 rounded-full border border-[var(--hairline)] p-1 shadow-[0_14px_40px_-18px_rgba(0,0,0,0.32)]"
      >
        {BOARD_LIST.map((board) => {
          const active = config.board === board.id;
          return (
            <motion.button
              key={board.id}
              type="button"
              onClick={() => setBoard(board.id)}
              aria-pressed={active}
              aria-label={`${board.name} shape`}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              transition={{ type: "spring", stiffness: 420, damping: 26 }}
              className={cn(
                "relative grid size-9 place-items-center rounded-full transition-colors duration-200",
                active
                  ? "text-[var(--bg)]"
                  : "text-[var(--text-secondary)] hover:bg-[color-mix(in_srgb,var(--text)_6%,transparent)] hover:text-[var(--text)]",
              )}
            >
              {active && (
                <motion.span
                  layoutId="shape-rail-active"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-[var(--text)]"
                />
              )}
              <BoardGlyph variant={board.id} className="relative z-10 h-[18px] w-auto" />
            </motion.button>
          );
        })}

        <span aria-hidden className="my-1 h-px w-5 bg-[var(--line)]" />

        <TimberSwatches
          value={config.timber}
          onChange={setTimber}
          direction="column"
          showLabels={false}
          size="sm"
        />
      </motion.div>
    </div>
  );
}
