"use client";

import { TIMBER_LIST, TIMBER_SWATCH_GRADIENTS } from "@/features/surfboard/presets/timbers";
import { useWoodSwatches } from "@/features/surfboard/materials/useWoodSwatches";
import type { TimberId } from "@/features/surfboard/types";
import { cn } from "@/lib/utils";
import { OptionSwatch } from "./OptionSwatch";

/**
 * Timber as colour: the grain fills the circle, the ring carries the state.
 */
export function TimberSwatches({
  value,
  onChange,
  direction = "row",
  showLabels = true,
  size = "md",
  className,
}: {
  value: TimberId;
  onChange: (id: TimberId) => void;
  direction?: "row" | "column";
  showLabels?: boolean;
  size?: "sm" | "md";
  className?: string;
}) {
  const swatches = useWoodSwatches();

  return (
    <div
      className={cn(
        direction === "column"
          ? "flex flex-col items-center gap-3"
          : "flex items-start justify-between gap-2",
        className,
      )}
    >
      {TIMBER_LIST.map((item) => {
        const active = item.id === value;
        const swatch = swatches[item.id];
        return (
          <OptionSwatch
            key={item.id}
            active={active}
            onClick={() => onChange(item.id)}
            ariaLabel={item.name}
            label={showLabels ? item.shortName : undefined}
            size={size}
            className={direction === "row" ? "flex-1" : undefined}
          >
            <span
              aria-hidden
              className="absolute inset-0 rounded-full bg-cover bg-center transition-transform duration-500 group-hover:scale-[1.03]"
              style={{
                backgroundImage: swatch
                  ? `url(${swatch})`
                  : TIMBER_SWATCH_GRADIENTS[item.id],
              }}
            />
          </OptionSwatch>
        );
      })}
    </div>
  );
}
