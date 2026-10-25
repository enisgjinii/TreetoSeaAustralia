"use client";

import { motion } from "motion/react";
import { BOARD_LIST } from "@/features/surfboard/presets/boards";
import { useStudioStore } from "@/stores/studio-store";
import { useUiStore } from "@/stores/ui-store";
import { springSoft } from "@/lib/motion";
import { cn, journeyVeil } from "@/lib/utils";
import { BoardGlyph } from "./BoardGlyph";
import { TimberSwatches } from "./TimberSwatches";
import { FinishSwatches } from "./FinishSwatches";
import { FinPicker } from "./FinPicker";
import { OptionSwatch } from "./OptionSwatch";
import { SectionLabel } from "./SectionLabel";

const row = "pointer-events-auto flex w-full items-start justify-between gap-3";

const rowEnter = (delay: number) => ({
  initial: { opacity: 0, x: -16 },
  animate: { opacity: 1, x: 0 },
  transition: { type: "spring" as const, stiffness: 240, damping: 26, delay },
});

/**
 * Board identity as open rows — shape, timber, finish — and the fins folded
 * into one disclosure. No panels: the circle-plus-caption language of the
 * finish, stacked with air between.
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
        "pointer-events-none absolute inset-y-0 left-5 z-30 hidden items-center transition-[opacity,filter] duration-500 lg:flex",
        dimmed && journeyVeil,
      )}
    >
      <div className="pointer-events-auto flex w-[196px] flex-col items-center gap-4">
        <SectionLabel delay={0.24}>Type</SectionLabel>
        <motion.div {...rowEnter(0.28)} className={row}>
          {BOARD_LIST.map((board) => {
            const active = config.board === board.id;
            return (
              <OptionSwatch
                key={board.id}
                active={active}
                onClick={() => setBoard(board.id)}
                ariaLabel={`${board.name} shape`}
                label={board.shortName}
                className="flex-1"
              >
                <BoardGlyph
                  variant={board.id}
                  className="relative z-10 h-5 w-auto text-[var(--text)]"
                />
              </OptionSwatch>
            );
          })}
        </motion.div>

        <SectionLabel delay={0.32}>Timber</SectionLabel>
        <motion.div {...rowEnter(0.36)} className={row}>
          <TimberSwatches value={config.timber} onChange={setTimber} className="w-full gap-3" />
        </motion.div>

        <SectionLabel delay={0.4}>Finish</SectionLabel>
        <motion.div {...rowEnter(0.44)} className={row}>
          <FinishSwatches
            value={config.surface}
            timber={config.timber}
            onChange={setSurface}
            className="w-full gap-3"
          />
        </motion.div>

        <motion.span
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={springSoft}
          className="h-px w-full bg-[var(--line)]"
        />

        <motion.div {...rowEnter(0.52)} className="w-full">
          <FinPicker />
        </motion.div>
      </div>
    </div>
  );
}
