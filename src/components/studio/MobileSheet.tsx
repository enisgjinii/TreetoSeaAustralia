"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Configurator } from "./Configurator";
import { useUiStore } from "@/stores/ui-store";
import { useStudioStore } from "@/stores/studio-store";
import { BOARD_PRESETS } from "@/features/surfboard/presets/boards";
import { TIMBER_LIST, TIMBER_SWATCH_GRADIENTS } from "@/features/surfboard/presets/timbers";
import { SURFACE_FINISH_LIST } from "@/features/surfboard/presets/finishes";
import { FIN_SETUP_LIST } from "@/features/surfboard/presets/fins";
import { useWoodSwatches } from "@/features/surfboard/materials/useWoodSwatches";
import { cn, formatFeetInches, journeyVeil } from "@/lib/utils";
import { transitionBase, transitionFast } from "@/lib/motion";

export function MobileSheet() {
  const expanded = useUiStore((state) => state.sheetExpanded);
  const setExpanded = useUiStore((state) => state.setSheetExpanded);
  const playing = useUiStore((state) => state.cinematic === "playing");
  const config = useStudioStore((state) => state.config);
  const swatches = useWoodSwatches();

  const preset = BOARD_PRESETS[config.board];
  const timber = TIMBER_LIST.find((item) => item.id === config.timber) ?? TIMBER_LIST[0];
  const surface =
    SURFACE_FINISH_LIST.find((item) => item.id === config.surface) ?? SURFACE_FINISH_LIST[0];
  const fins = FIN_SETUP_LIST.find((item) => item.id === config.fins) ?? FIN_SETUP_LIST[0];

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expanded, setExpanded]);

  return (
    <>
      <AnimatePresence>
        {expanded && (
          <motion.button
            type="button"
            aria-label="Collapse configurator"
            onClick={() => setExpanded(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={transitionFast}
            className="absolute inset-0 z-30 bg-black/20 backdrop-blur-[2px] lg:hidden"
          />
        )}
      </AnimatePresence>

      <div
        className={cn(
          "absolute inset-x-0 bottom-0 z-40 flex flex-col overflow-hidden border-t border-[var(--hairline)] transition-[height,opacity,filter] duration-500 [transition-timing-function:cubic-bezier(0.32,0.72,0,1)] lg:hidden",
          expanded
            ? "h-[92%] rounded-t-[28px] bg-[var(--surface)]"
            : "h-[76px] rounded-t-[22px] bg-[var(--glass-strong)] backdrop-blur-2xl",
          playing && journeyVeil,
        )}
      >
        {expanded ? (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...transitionBase, delay: 0.08 }}
            className="flex min-h-0 flex-1 flex-col"
          >
            <Configurator inSheet onClose={() => setExpanded(false)} />
          </motion.div>
        ) : (
          <motion.button
            type="button"
            onClick={() => setExpanded(true)}
            aria-expanded={expanded}
            aria-controls="mobile-configurator"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={transitionBase}
            className="relative flex h-[76px] w-full items-center justify-between gap-3 px-5 pt-2 text-left"
          >
            <span
              aria-hidden
              className="absolute left-1/2 top-2 h-1 w-9 -translate-x-1/2 rounded-full bg-[var(--line-strong)]"
            />
            <span className="flex min-w-0 items-center gap-3">
              <span
                aria-hidden
                className="size-9 shrink-0 rounded-full border border-[var(--line)] bg-cover bg-center"
                style={{
                  backgroundImage: swatches[config.timber]
                    ? `url(${swatches[config.timber]})`
                    : TIMBER_SWATCH_GRADIENTS[config.timber],
                }}
              />
              <span className="min-w-0">
                <span className="block truncate text-[12px] font-semibold tracking-[-0.01em]">
                  {preset.shortName} · {formatFeetInches(config.lengthIn)}
                </span>
                <span className="mt-0.5 block truncate text-[10px] text-[var(--text-muted)]">
                  {timber.shortName} · {surface.name} · {fins.name}
                </span>
              </span>
            </span>
            <span className="inline-flex h-8 shrink-0 items-center rounded-full bg-[var(--text)] px-3.5 text-[10px] font-medium text-[var(--bg)]">
              Configure
            </span>
          </motion.button>
        )}
      </div>
    </>
  );
}
