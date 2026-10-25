"use client";

import { FIN_TONE_LIST } from "@/features/surfboard/presets/finTones";
import { TIMBER_PRESETS } from "@/features/surfboard/presets/timbers";
import type { FinToneId, TimberId } from "@/features/surfboard/types";
import { cn } from "@/lib/utils";
import { OptionSwatch } from "./OptionSwatch";

/**
 * Fin colour as a row of dots. "Timber" borrows the board's own stock, so its
 * dot follows the selected timber instead of holding a fixed colour.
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
  const timberSwatch = `linear-gradient(135deg, ${TIMBER_PRESETS[timber].light} 0%, ${TIMBER_PRESETS[timber].base} 55%, ${TIMBER_PRESETS[timber].dark} 100%)`;

  return (
    <div className={cn("flex items-start justify-between gap-2", className)}>
      {FIN_TONE_LIST.map((tone) => (
        <OptionSwatch
          key={tone.id}
          active={tone.id === value}
          onClick={() => onChange(tone.id)}
          ariaLabel={`${tone.name} fins`}
          label={tone.name}
          size="sm"
          className="flex-1"
        >
          <span
            aria-hidden
            className="absolute inset-0 rounded-full bg-cover bg-center"
            style={{ background: tone.id === "timber" ? timberSwatch : tone.swatch }}
          />
        </OptionSwatch>
      ))}
    </div>
  );
}
