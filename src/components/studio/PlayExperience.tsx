"use client";

import { useCallback, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Play, RotateCcw, SkipForward } from "lucide-react";
import { useUiStore } from "@/stores/ui-store";
import { useReducedMotion } from "@/hooks/useThemeMode";
import {
  CINEMATIC_MS,
  REDUCED_CINEMATIC_MS,
  startCinematic,
  stopCinematic,
} from "@/features/surfboard/three/cinematic";
import { springSoft } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * The one control for the play experience. It owns the clock: the scene simply
 * reads it, so replay always behaves identically and a second click can only
 * ever mean "skip", never a duplicate run.
 */
export function PlayExperience() {
  const cinematic = useUiStore((state) => state.cinematic);
  const setCinematic = useUiStore((state) => state.setCinematic);
  const reduced = useReducedMotion();
  const timer = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  const finish = useCallback(() => {
    clearTimer();
    stopCinematic();
    setCinematic("done");
  }, [clearTimer, setCinematic]);

  const begin = useCallback(() => {
    clearTimer();
    startCinematic(reduced);
    setCinematic("playing");
    timer.current = window.setTimeout(finish, reduced ? REDUCED_CINEMATIC_MS : CINEMATIC_MS);
  }, [clearTimer, finish, reduced, setCinematic]);

  useEffect(() => {
    return () => {
      clearTimer();
      stopCinematic();
    };
  }, [clearTimer]);

  const playing = cinematic === "playing";
  const done = cinematic === "done";
  const Icon = playing ? SkipForward : done ? RotateCcw : Play;
  const label = playing ? "Skip" : done ? "Replay experience" : "Play experience";

  return (
    <motion.button
      type="button"
      onClick={playing ? finish : begin}
      aria-label={playing ? "Skip the experience" : label}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      transition={springSoft}
      className={cn(
        "glass pointer-events-auto inline-flex h-9 items-center gap-2 rounded-full border border-[var(--hairline)] px-4",
        "text-[11px] font-medium text-[var(--text)] shadow-[0_10px_30px_-16px_rgba(0,0,0,0.35)]",
        "transition-colors hover:bg-[color-mix(in_srgb,var(--surface)_92%,transparent)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text)]/30",
        playing && "text-[var(--text-secondary)]",
      )}
    >
      <Icon className="size-3.5" strokeWidth={2} />
      {label}
    </motion.button>
  );
}
