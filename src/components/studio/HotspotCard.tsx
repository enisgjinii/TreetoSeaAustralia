"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { HOTSPOTS, HOTSPOT_LIST } from "@/features/surfboard/presets/hotspots";
import { useStudioStore } from "@/stores/studio-store";
import { riseIn, springSoft } from "@/lib/motion";

export function HotspotCard() {
  const hotspot = useStudioStore((state) => state.hotspot);
  const closeHotspot = useStudioStore((state) => state.closeHotspot);
  const openHotspot = useStudioStore((state) => state.openHotspot);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!hotspot) return;
    closeRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        closeHotspot();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hotspot, closeHotspot]);

  const definition = hotspot ? HOTSPOTS[hotspot] : null;
  const index = hotspot ? HOTSPOT_LIST.findIndex((item) => item.id === hotspot) : -1;
  const previous =
    index >= 0 ? HOTSPOT_LIST[(index - 1 + HOTSPOT_LIST.length) % HOTSPOT_LIST.length] : null;
  const next = index >= 0 ? HOTSPOT_LIST[(index + 1) % HOTSPOT_LIST.length] : null;

  return (
    <AnimatePresence>
      {definition && hotspot && previous && next && (
        <motion.div
          key={hotspot}
          variants={riseIn}
          initial="hidden"
          animate="show"
          exit="exit"
          role="region"
          aria-label={`Concept detail: ${definition.title}`}
          className="glass-strong absolute inset-x-3 bottom-[156px] z-40 rounded-[22px] border border-[var(--hairline)] p-5 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.4)] sm:inset-x-0 sm:mx-auto sm:w-[340px] lg:bottom-[88px]"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Detail {String(definition.index).padStart(2, "0")} / 05
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={closeHotspot}
              aria-label="Close detail"
              className="grid size-7 place-items-center rounded-full text-[var(--text-muted)] transition hover:bg-[color-mix(in_srgb,var(--text)_6%,transparent)] hover:text-[var(--text)]"
            >
              <X className="size-3.5" />
            </button>
          </div>
          <h3 className="mt-2 text-[24px] font-semibold leading-none tracking-[-0.035em]">
            {definition.title}
          </h3>
          <p className="mt-3 text-[12px] leading-[1.65] text-[var(--text-secondary)]">
            {definition.description}
          </p>
          <p className="mt-3 border-t border-[var(--line)] pt-3 text-[9px] leading-[1.6] text-[var(--text-muted)]">
            {definition.note}
          </p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-[9px] uppercase tracking-[0.13em] text-[var(--text-muted)]">
              Explore details
            </span>
            <div className="flex items-center gap-1">
              <motion.button
                type="button"
                onClick={() => openHotspot(previous.id)}
                aria-label={`Previous detail: ${previous.title}`}
                whileTap={{ scale: 0.9 }}
                transition={springSoft}
                className="grid size-7 place-items-center rounded-full border border-[var(--line)] text-[var(--text-secondary)] transition hover:border-[var(--line-strong)] hover:text-[var(--text)]"
              >
                <ChevronLeft className="size-3.5" />
              </motion.button>
              <motion.button
                type="button"
                onClick={() => openHotspot(next.id)}
                aria-label={`Next detail: ${next.title}`}
                whileTap={{ scale: 0.9 }}
                transition={springSoft}
                className="grid size-7 place-items-center rounded-full border border-[var(--line)] text-[var(--text-secondary)] transition hover:border-[var(--line-strong)] hover:text-[var(--text)]"
              >
                <ChevronRight className="size-3.5" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
