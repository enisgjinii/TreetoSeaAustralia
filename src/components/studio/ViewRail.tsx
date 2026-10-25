"use client";

import { motion } from "motion/react";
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

/** Camera presets as a quiet vertical rail on the right, centred on the stage. */
export function ViewRail() {
  const view = useStudioStore((state) => state.view);
  const setView = useStudioStore((state) => state.setView);
  const dimmed = useUiStore((state) => state.cinematic === "playing");

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-y-0 right-3 z-30 flex items-center transition-[opacity,filter] duration-500 lg:right-5",
        dimmed && journeyVeil,
      )}
    >
      <motion.div
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 26, delay: 0.35 }}
        className="glass pointer-events-auto flex flex-col items-center gap-0.5 rounded-full border border-[var(--hairline)] p-1 shadow-[0_14px_40px_-18px_rgba(0,0,0,0.32)]"
      >
        {VIEWS.map((item) => {
          const active = view === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              aria-label={`${item.label} view`}
              aria-pressed={active}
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
                  layoutId="view-rail-active"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-[var(--text)]"
                />
              )}
              <ViewGlyph view={item.id} className="relative z-10 size-[19px]" />
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}
