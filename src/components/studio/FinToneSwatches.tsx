"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { FIN_TONE_LIST } from "@/features/surfboard/presets/finTones";
import { TIMBER_PRESETS } from "@/features/surfboard/presets/timbers";
import type { FinToneId, TimberId } from "@/features/surfboard/types";
import { springSoft } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Fin colour as a row of lacquered wells: a soft dome of light over the tone, a
 * hairline edge, and one ring that slides from chip to chip as the pick moves.
 * "Timber" borrows the board's own stock, so its well follows the timber.
 */
export function FinToneSwatches({
  value,
  timber,
  onChange,
  className,
}: {
  value: FinToneId;
  timber: TimberId;
  onChange: (id: FinToneId) => void;
  className?: string;
}) {
  // Unique per instance so the rail and the mobile sheet never share a ring.
  const instance = useId();
  const timberSwatch = `linear-gradient(135deg, ${TIMBER_PRESETS[timber].light} 0%, ${TIMBER_PRESETS[timber].base} 55%, ${TIMBER_PRESETS[timber].dark} 100%)`;

  return (
    <div className={cn("flex items-start justify-between gap-2", className)}>
      {FIN_TONE_LIST.map((tone) => {
        const active = tone.id === value;
        return (
          <button
            key={tone.id}
            type="button"
            onClick={() => onChange(tone.id)}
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
              <motion.span
                whileTap={{ scale: 0.94 }}
                transition={springSoft}
                className="relative size-10 overflow-hidden rounded-full shadow-[0_1px_3px_rgba(15,20,22,0.2)] transition-transform duration-300 group-hover:scale-[1.05]"
                style={{ background: tone.id === "timber" ? timberSwatch : tone.swatch }}
              >
                <span
                  aria-hidden
                  className="absolute inset-0 rounded-full bg-[radial-gradient(70%_55%_at_32%_20%,rgba(255,255,255,0.55),rgba(255,255,255,0)_58%)]"
                />
                <span
                  aria-hidden
                  className="absolute inset-0 rounded-full bg-[linear-gradient(155deg,rgba(255,255,255,0.12),rgba(0,0,0,0.06)_52%,rgba(0,0,0,0.2))]"
                />
                <span
                  aria-hidden
                  className="absolute inset-0 rounded-full ring-1 ring-inset ring-black/10"
                />
              </motion.span>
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
    </div>
  );
}
