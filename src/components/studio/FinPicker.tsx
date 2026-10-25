"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import type { FinSetupId } from "@/features/surfboard/types";
import { useStudioStore } from "@/stores/studio-store";
import { springSoft } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { FinSwatches } from "./FinSwatches";
import { readLogo } from "@/lib/logo";
import { FinToneSwatches } from "./FinToneSwatches";
import { SectionLabel } from "./SectionLabel";

/**
 * Fins, colour and stamp as open sections in the rail, like shape and timber.
 * While the rail shows them the camera settles on the fin cluster.
 */
export function FinPicker() {
  const config = useStudioStore((state) => state.config);
  const setFins = useStudioStore((state) => state.setFins);
  const setFinTone = useStudioStore((state) => state.setFinTone);
  const setFinColor = useStudioStore((state) => state.setFinColor);
  const setFinLogo = useStudioStore((state) => state.setFinLogo);
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleFinMark = useStudioStore((state) => state.toggleFinMark);
  const focusFins = useStudioStore((state) => state.focusFins);
  const releaseFins = useStudioStore((state) => state.releaseFins);

  // The camera zooms in only when a fin setup is picked, then backs out once the
  // rail has been idle. Colour and stamp changes keep the close-up without moving it.
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hold = () => {
    if (settle.current) clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      settle.current = null;
      releaseFins();
    }, 1800);
  };
  const pickFins = (id: FinSetupId) => {
    setFins(id);
    focusFins();
    hold();
  };

  useEffect(() => {
    return () => {
      if (settle.current) {
        clearTimeout(settle.current);
        releaseFins();
      }
    };
  }, [releaseFins]);

  return (
    <div className="pointer-events-auto flex w-full flex-col items-center gap-4">
      <SectionLabel delay={0.5}>Fins</SectionLabel>
      <FinSwatches value={config.fins} onChange={pickFins} className="w-full gap-3" />

      <SectionLabel delay={0.56}>Colour</SectionLabel>
      <FinToneSwatches
        value={config.finTone}
        timber={config.timber}
        customColor={config.finColor}
        onChange={(id) => {
          setFinTone(id);
          hold();
        }}
        onCustomColor={(color) => {
          setFinColor(color);
          hold();
        }}
        className="w-full"
      />

      <SectionLabel delay={0.62}>Stamped mark</SectionLabel>
      <button
        type="button"
        role="switch"
        aria-checked={config.finMark}
        aria-label="Stamped fin mark"
        onClick={() => {
          toggleFinMark();
          hold();
        }}
        className="group/stamp relative flex h-6 items-center justify-center"
      >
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

      {config.finMark && (
        <div className="flex items-center justify-center gap-3 text-[11px]">
          {config.finLogo && (
            <img
              src={config.finLogo}
              alt=""
              className="size-7 rounded-full bg-[var(--surface)] object-contain shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)]"
            />
          )}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text)]"
          >
            {config.finLogo ? "Replace logo" : "Upload logo"}
          </button>
          {config.finLogo && (
            <button
              type="button"
              onClick={() => setFinLogo(null)}
              className="text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
            >
              Remove
            </button>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) setFinLogo(await readLogo(file));
            }}
          />
        </div>
      )}
    </div>
  );
}
