"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useStudioStore } from "@/stores/studio-store";
import { useUiStore } from "@/stores/ui-store";
import type { CameraPreset } from "@/features/surfboard/types";
import { cn, journeyVeil } from "@/lib/utils";
import { ViewGlyph } from "./ViewGlyph";

const VIEWS: Array<{ id: CameraPreset; label: string }> = [
  { id: "hero", label: "Hero" },
  { id: "deck", label: "Deck" },
  { id: "profile", label: "Profile" },
  { id: "bottom", label: "Bottom" },
  { id: "hand", label: "Hand" },
  { id: "detail", label: "Detail" },
];

/**
 * Camera presets as one pill on the right. Closed, it is just the current view;
 * hover or tap grows it into the full list in place. It steps aside while the
 * board is being moved.
 */
export function ViewRail() {
  const view = useStudioStore((state) => state.view);
  const setView = useStudioStore((state) => state.setView);
  const dimmed = useUiStore((state) => state.cinematic === "playing");
  const [open, setOpen] = useState(false);
  const [moving, setMoving] = useState(false);

  const current = VIEWS.find((item) => item.id === view) ?? VIEWS[0];
  const shown = open ? VIEWS : [current];

  // A press on the board marks it as being moved; the rail waits until release.
  useEffect(() => {
    const onDown = (event: PointerEvent) => {
      if ((event.target as Element | null)?.closest(".stage-canvas")) setMoving(true);
    };
    const onUp = () => setMoving(false);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-y-0 right-3 z-30 flex items-center transition-[opacity,filter] duration-300 lg:right-5",
        dimmed && journeyVeil,
        (moving || dimmed) && "opacity-0",
      )}
    >
      <motion.div
        layout
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{
          layout: { type: "spring", stiffness: 380, damping: 34 },
          default: { duration: 0.3 },
        }}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className="glass pointer-events-auto flex flex-col items-center gap-0.5 rounded-full p-1 shadow-[0_14px_40px_-18px_rgba(0,0,0,0.32)]"
      >
        <AnimatePresence initial={false}>
          {shown.map((item) => {
            const active = view === item.id;
            return (
              <motion.button
                key={item.id}
                layout="position"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                type="button"
                onClick={() => {
                  if (!open) {
                    setOpen(true);
                    return;
                  }
                  setView(item.id);
                  setOpen(false);
                }}
                aria-label={`${item.label} view`}
                aria-pressed={active}
                transition={{ type: "spring", stiffness: 420, damping: 30 }}
                className={cn(
                  "relative grid size-9 place-items-center rounded-full transition-colors duration-200",
                  active
                    ? "text-[var(--bg)]"
                    : "text-[var(--text-secondary)] hover:bg-[color-mix(in_srgb,var(--text)_6%,transparent)] hover:text-[var(--text)]",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="view-rail-active"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-[var(--text)]"
                  />
                )}
                <ViewGlyph view={item.id} className="relative z-10 size-[19px]" />
              </motion.button>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
