"use client";

import { FIN_SETUP_LIST } from "@/features/surfboard/presets/fins";
import type { FinSetupId } from "@/features/surfboard/types";
import { cn } from "@/lib/utils";
import { FinGlyph } from "./BoardGlyph";
import { OptionSwatch } from "./OptionSwatch";

/** Fins as a count you can see: two, three or four silhouettes in the circle. */
export function FinSwatches({
  value,
  onChange,
  ringOffset = "surface",
  className,
}: {
  value: FinSetupId;
  onChange: (id: FinSetupId) => void;
  ringOffset?: "surface" | "clear";
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-2", className)}>
      {FIN_SETUP_LIST.map((item) => (
        <OptionSwatch
          key={item.id}
          active={item.id === value}
          onClick={() => onChange(item.id)}
          ariaLabel={`${item.name}, ${item.count} fins`}
          label={item.name}
          ringOffset={ringOffset}
          className="flex-1"
        >
          <span
            aria-hidden
            className="absolute inset-0 rounded-full bg-[color-mix(in_srgb,var(--text)_6%,transparent)]"
          />
          <FinGlyph count={item.count} className="relative z-10 h-4 w-auto text-[var(--text)]" />
        </OptionSwatch>
      ))}
    </div>
  );
}
