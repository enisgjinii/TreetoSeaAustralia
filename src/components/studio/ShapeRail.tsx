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
import { FinSwatches } from "./FinSwatches";
import { FinToneSwatches } from "./FinToneSwatches";
import { OptionSwatch } from "./OptionSwatch";

const row = "pointer-events-auto flex w-full items-start justify-between gap-3";

const rowEnter = (delay: number) => ({
  initial: { opacity: 0, x: -16 },
  animate: { opacity: 1, x: 0 },
  transition: { type: "spring" as const, stiffness: 240, damping: 26, delay },
});

/**
 * Board identity as open rows — shape, timber, finish, then the fin set, its
 * colour and the stamp. No boxes: the same circle-plus-caption language as the
 * finish, stacked with air between.
 */
export function ShapeRail() {
  const config = useStudioStore((state) => state.config);
  const setBoard = useStudioStore((state) => state.setBoard);
  const setTimber = useStudioStore((state) => state.setTimber);
  const setSurface = useStudioStore((state) => state.setSurface);
  const setFins = useStudioStore((state) => state.setFins);
  const setFinTone = useStudioStore((state) => state.setFinTone);
  const toggleFinMark = useStudioStore((state) => state.toggleFinMark);
  const dimmed = useUiStore((state) => state.cinematic === "playing");

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-y-0 left-5 z-30 hidden items-center transition-[opacity,filter] duration-500 lg:flex",
        dimmed && journeyVeil,
      )}
    >
      <div className="flex w-[196px] flex-col items-center gap-4">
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

        <motion.div {...rowEnter(0.36)} className={row}>
          <TimberSwatches value={config.timber} onChange={setTimber} className="w-full gap-3" />
        </motion.div>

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

        <motion.div {...rowEnter(0.52)} className={row}>
          <FinSwatches value={config.fins} onChange={setFins} className="w-full gap-3" />
        </motion.div>

        <motion.div {...rowEnter(0.6)} className={row}>
          <FinToneSwatches
            value={config.finTone}
            timber={config.timber}
            onChange={setFinTone}
            className="w-full gap-3"
          />
        </motion.div>

        <motion.button
          {...rowEnter(0.68)}
          type="button"
          role="switch"
          aria-checked={config.finMark}
          aria-label="Stamped fin mark"
          onClick={toggleFinMark}
          whileTap={{ scale: 0.98 }}
          className="group pointer-events-auto flex h-6 w-full items-center justify-between"
        >
          <span
            className={cn(
              "text-[10px] leading-none transition-colors",
              config.finMark
                ? "text-[var(--text)]"
                : "text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]",
            )}
          >
            Stamped mark
          </span>
          <span
            className={cn(
              "relative h-[18px] w-[30px] shrink-0 rounded-full transition-colors duration-300",
              config.finMark
                ? "bg-[var(--switch-on)]"
                : "bg-[color-mix(in_srgb,var(--text)_16%,transparent)]",
            )}
          >
            <motion.span
              layout
              transition={springSoft}
              className={cn(
                "absolute top-[2px] size-[14px] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.25)]",
                config.finMark ? "left-[14px]" : "left-[2px]",
              )}
            />
          </span>
        </motion.button>
      </div>
    </div>
  );
}
