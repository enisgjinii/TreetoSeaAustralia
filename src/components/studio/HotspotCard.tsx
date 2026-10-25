"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { HOTSPOTS, HOTSPOT_LIST } from "@/features/surfboard/presets/hotspots";
import { useStudioStore } from "@/stores/studio-store";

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

  if (!hotspot) return null;
  const definition = HOTSPOTS[hotspot];
  const index = HOTSPOT_LIST.findIndex((item) => item.id === hotspot);
  const previous = HOTSPOT_LIST[(index - 1 + HOTSPOT_LIST.length) % HOTSPOT_LIST.length];
  const next = HOTSPOT_LIST[(index + 1) % HOTSPOT_LIST.length];

  return (
    <div
      role="region"
      aria-label={`Concept detail: ${definition.title}`}
      className="glass-strong absolute inset-x-3 bottom-[156px] z-40 rounded-[22px] border border-[var(--hairline)] p-5 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.4)] sm:inset-x-auto sm:bottom-20 sm:left-5 sm:w-[340px]"
    >
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
          Detail {definition.index} / 05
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
          <button
            type="button"
            onClick={() => openHotspot(previous.id)}
            aria-label={`Previous detail: ${previous.title}`}
            className="grid size-7 place-items-center rounded-full border border-[var(--line)] text-[var(--text-secondary)] transition hover:border-[var(--line-strong)] hover:text-[var(--text)]"
          >
            <ChevronLeft className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => openHotspot(next.id)}
            aria-label={`Next detail: ${next.title}`}
            className="grid size-7 place-items-center rounded-full border border-[var(--line)] text-[var(--text-secondary)] transition hover:border-[var(--line-strong)] hover:text-[var(--text)]"
          >
            <ChevronRight className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
