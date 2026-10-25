"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { FIN_SETUP_LIST } from "@/features/surfboard/presets/fins";
import { useStudioStore } from "@/stores/studio-store";
import { springSoft } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { FinGlyph } from "./BoardGlyph";
import { FinSwatches } from "./FinSwatches";
import { FinToneSwatches } from "./FinToneSwatches";

/**
 * Fins folded into one rail dropdown. Opening it turns the board tail-on and
 * pulls the camera into the cluster, so each choice is judged where it lives.
 */
export function FinPicker() {
  const [open, setOpen] = useState(false);
  const groupRef = useRef<HTMLDivElement>(null);

  const config = useStudioStore((state) => state.config);
  const setFins = useStudioStore((state) => state.setFins);
  const setFinTone = useStudioStore((state) => state.setFinTone);
  const toggleFinMark = useStudioStore((state) => state.toggleFinMark);
  const focusFins = useStudioStore((state) => state.focusFins);
  const releaseFins = useStudioStore((state) => state.releaseFins);

  const setup = FIN_SETUP_LIST.find((item) => item.id === config.fins) ?? FIN_SETUP_LIST[0];

  const close = useCallback(() => {
    setOpen(false);
    releaseFins();
  }, [releaseFins]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!groupRef.current?.contains(event.target as Node)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  // Leaving the rail for a narrow stage folds the picker away with the camera.
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  }, [open]);
  useEffect(() => {
    return () => {
      if (openRef.current) releaseFins();
    };
  }, [releaseFins]);

  const toggle = () => {
    if (open) {
      close();
      return;
    }
    setOpen(true);
    focusFins();
  };

  return (
    <div ref={groupRef} className="pointer-events-auto relative w-full">
      <motion.button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="fin-picker"
        aria-label={`Fins: ${setup.name}`}
        whileTap={{ scale: 0.98 }}
        transition={springSoft}
        className={cn(
          "group flex h-8 w-full items-center justify-between gap-2 rounded-full border px-3 transition-colors duration-200",
          open
            ? "border-[color-mix(in_srgb,var(--text)_26%,transparent)] text-[var(--text)]"
            : "border-[var(--line)] text-[var(--text-secondary)] hover:border-[var(--line-strong)] hover:text-[var(--text)]",
        )}
      >
        <span className="flex items-center gap-1.5">
          <FinGlyph count={setup.count} className="h-3 w-auto" />
          <span className="text-[10px] leading-none">Fins</span>
        </span>
        <span className="flex items-center gap-1">
          <span className="text-[10px] leading-none">{setup.name}</span>
          <ChevronDown
            className={cn(
              "size-3 opacity-55 transition-transform duration-200",
              open && "rotate-180",
            )}
          />
        </span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="fin-picker"
            id="fin-picker"
            role="group"
            aria-label="Fin options"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.985 }}
            transition={springSoft}
            className="absolute left-0 top-[calc(100%+10px)] z-40 w-[216px] origin-top"
          >
            <div className="flex flex-col gap-5">
              <FinSwatches
                value={config.fins}
                onChange={setFins}
                ringOffset="clear"
                className="w-full gap-3"
              />
              <FinToneSwatches
                value={config.finTone}
                timber={config.timber}
                onChange={setFinTone}
                className="w-full gap-3"
              />
              <button
                type="button"
                role="switch"
                aria-checked={config.finMark}
                aria-label="Stamped fin mark"
                onClick={toggleFinMark}
                className="group/stamp flex h-6 w-full items-center justify-between"
              >
                <span
                  className={cn(
                    "text-[10px] leading-none transition-colors",
                    config.finMark
                      ? "text-[var(--text)]"
                      : "text-[var(--text-muted)] group-hover/stamp:text-[var(--text-secondary)]",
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
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
