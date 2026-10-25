"use client";

import { motion } from "motion/react";
import { BOARD_LIST } from "@/features/surfboard/presets/boards";
import { useStudioStore } from "@/stores/studio-store";
import { useUiStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";
import { BoardGlyph } from "./BoardGlyph";
import { TimberSwatches } from "./TimberSwatches";
import { FinishSwatches } from "./FinishSwatches";
import { OptionSwatch } from "./OptionSwatch";

const row = "pointer-events-auto flex items-start justify-center gap-3";

/**
 * Board identity as three open rows — shape, timber, finish. No boxes: the same
 * circle-plus-caption language as the finish, stacked with air between.
 */
export function ShapeRail() {
  const config = useStudioStore((state) => state.config);
  const setBoard = useStudioStore((state) => state.setBoard);
  const setTimber = useStudioStore((state) => state.setTimber);
  const setSurface = useStudioStore((state) => state.setSurface);
  const dimmed = useUiStore((state) => state.cinematic === "playing");

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-y-0 left-5 z-30 hidden items-center transition-opacity duration-500 lg:flex",
        dimmed && "opacity-25",
      )}
    >
      <div className="flex flex-col items-center gap-4">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 26, delay: 0.28 }}
          className={row}
        >
          {BOARD_LIST.map((board) => {
            const active = config.board === board.id;
            return (
              <OptionSwatch
                key={board.id}
                active={active}
                onClick={() => setBoard(board.id)}
                ariaLabel={`${board.name} shape`}
                label={board.shortName}
              >
                <BoardGlyph
                  variant={board.id}
                  className="relative z-10 h-5 w-auto text-[var(--text)]"
                />
              </OptionSwatch>
            );
          })}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 26, delay: 0.36 }}
          className="pointer-events-auto"
        >
          <TimberSwatches value={config.timber} onChange={setTimber} className="gap-3" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 26, delay: 0.5 }}
          className="pointer-events-auto"
        >
          <FinishSwatches
            value={config.surface}
            timber={config.timber}
            onChange={setSurface}
            className="gap-3"
          />
        </motion.div>
      </div>
    </div>
  );
}
