"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FIN_TONE_LIST } from "@/features/surfboard/presets/finTones";
import { TIMBER_PRESETS } from "@/features/surfboard/presets/timbers";
import type { FinToneId, TimberId } from "@/features/surfboard/types";
import { springSoft } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { FinColorPicker } from "./FinColorPicker";

const CUSTOM_WELL =
  "conic-gradient(from 90deg, #e8795d, #e7c36b, #7bb88a, #5fa8b8, #6f7fd0, #c879b8, #e8795d)";
const CUSTOM_START = "#c8553d";

/** One lacquered well: a soft dome of light, a hairline edge, no outline. */
function Well({ background, whileTap = true }: { background: string; whileTap?: boolean }) {
  return (
    <motion.span
      whileTap={whileTap ? { scale: 0.94 } : undefined}
      transition={springSoft}
      className="relative size-10 overflow-hidden rounded-full shadow-[0_1px_3px_rgba(15,20,22,0.2)] transition-transform duration-300 group-hover:scale-[1.05]"
      style={{ background }}
    >
      <span
        aria-hidden
        className="absolute inset-0 rounded-full bg-[radial-gradient(70%_55%_at_32%_20%,rgba(255,255,255,0.55),rgba(255,255,255,0)_58%)]"
      />
      <span
        aria-hidden
        className="absolute inset-0 rounded-full bg-[linear-gradient(155deg,rgba(255,255,255,0.12),rgba(0,0,0,0.06)_52%,rgba(0,0,0,0.2))]"
      />
      <span aria-hidden className="absolute inset-0 rounded-full ring-1 ring-inset ring-black/10" />
    </motion.span>
  );
}

/**
 * Fin colour as a row of lacquered wells: presets, then a Custom well that opens
 * an in-place colour field. "Timber" borrows the board's own stock, so its well
 * follows the timber.
 */
export function FinToneSwatches({
  value,
  timber,
  customColor,
  onChange,
  onCustomColor,
  className,
}: {
  value: FinToneId;
  timber: TimberId;
  /** A hand-picked colour; while set, it replaces the preset pick. */
  customColor: string | null;
  onChange: (id: FinToneId) => void;
  onCustomColor: (color: string) => void;
  className?: string;
}) {
  // Unique per instance so the rail and the mobile sheet never share a ring.
  const instance = useId();
  const [open, setOpen] = useState(false);
  const timberSwatch = `linear-gradient(135deg, ${TIMBER_PRESETS[timber].light} 0%, ${TIMBER_PRESETS[timber].base} 55%, ${TIMBER_PRESETS[timber].dark} 100%)`;
  const customActive = customColor !== null;

  const pickPreset = (id: FinToneId) => {
    setOpen(false);
    onChange(id);
  };

  const toggleCustom = () => {
    if (!customColor) onCustomColor(CUSTOM_START);
    setOpen((current) => !current);
  };

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-start justify-between gap-2">
        {FIN_TONE_LIST.map((tone) => {
          const active = !customActive && tone.id === value;
          return (
            <button
              key={tone.id}
              type="button"
              onClick={() => pickPreset(tone.id)}
              aria-pressed={active}
              aria-label={`${tone.name} fins`}
              className="group flex flex-1 flex-col items-center gap-2.5"
            >
              <span className="relative grid size-10 place-items-center">
                {active && (
                  <motion.span
                    layoutId={`fin-tone-${instance}`}
                    transition={springSoft}
                    className="pointer-events-none absolute -inset-[5px] rounded-full border-2 border-[var(--text)]"
                  />
                )}
                <Well background={tone.id === "timber" ? timberSwatch : tone.swatch} />
              </span>
              <span
                className={cn(
                  "text-[10px] leading-none transition-colors",
                  active ? "text-[var(--text)]" : "text-[var(--text-muted)]",
                )}
              >
                {tone.name}
              </span>
            </button>
          );
        })}

        <div className="flex flex-1 flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={toggleCustom}
            aria-expanded={open}
            aria-pressed={customActive}
            aria-label="Custom fin colour"
            className="group relative grid size-10 place-items-center"
          >
            {customActive && (
              <motion.span
                layoutId={`fin-tone-${instance}`}
                transition={springSoft}
                className="pointer-events-none absolute -inset-[5px] rounded-full border-2 border-[var(--text)]"
              />
            )}
            <Well background={customColor ?? CUSTOM_WELL} />
          </button>
          <span
            className={cn(
              "text-[10px] leading-none transition-colors",
              customActive ? "text-[var(--text)]" : "text-[var(--text-muted)]",
            )}
          >
            Custom
          </span>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && customColor && (
          <motion.div
            key="custom-field"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={springSoft}
            className="overflow-hidden"
          >
            <div className="rounded-[18px] bg-[var(--surface-raised)] p-3 shadow-[0_12px_30px_-18px_rgba(15,20,22,0.35)]">
              <FinColorPicker color={customColor} onChange={onCustomColor} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
