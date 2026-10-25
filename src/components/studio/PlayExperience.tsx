"use client";

import { useCallback, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Play, RotateCcw, SkipForward } from "lucide-react";
import { useUiStore } from "@/stores/ui-store";
import { useReducedMotion } from "@/hooks/useThemeMode";
import { cinematicTime, startCinematic, stopCinematic } from "@/features/surfboard/three/cinematic";
import { springSoft } from "@/lib/motion";
import { startSea, stopSea } from "@/lib/seaSound";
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
      window.clearInterval(timer.current);
      timer.current = null;
    }
  }, []);

  const finish = useCallback(() => {
    clearTimer();
    stopCinematic();
    stopSea();
    setCinematic("done");
  }, [clearTimer, setCinematic]);

  const begin = useCallback(() => {
    clearTimer();
    startCinematic(reduced);
    startSea();
    setCinematic("playing");
    // The clock pauses with the tab, so the film ends when the clock does.
    timer.current = window.setInterval(() => {
      if ((cinematicTime() ?? 1) >= 1) finish();
    }, 250);
  }, [clearTimer, finish, reduced, setCinematic]);

  useEffect(() => {
    return () => {
      clearTimer();
      stopCinematic();
      stopSea();
    };
  }, [clearTimer]);

  const playing = cinematic === "playing";
  const done = cinematic === "done";
  const Icon = playing ? SkipForward : done ? RotateCcw : Play;
  const label = playing ? "Skip experience" : done ? "Replay journey" : "Take it to the sea";

  return (
    <motion.button
      type="button"
      onClick={playing ? finish : begin}
      aria-label={
        playing
          ? "Skip the ocean journey"
          : done
            ? "Replay the ocean journey"
            : "Take your board to the sea"
      }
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
      <Icon className="size-3.5 shrink-0" strokeWidth={2} />
      <span className="hidden sm:inline">{label}</span>
    </motion.button>
  );
}
