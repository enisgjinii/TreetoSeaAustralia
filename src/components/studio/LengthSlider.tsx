"use client";

import { Slider } from "@/components/ui/slider";
import { cn, formatFeetInches } from "@/lib/utils";

/**
 * Board length as a ruler: every option printed above its own stop, driven by
 * the studio's Radix slider. Drag the thumb or click a number — both snap to the
 * board's valid lengths.
 */
export function LengthSlider({
  options,
  value,
  onChange,
  className,
}: {
  options: number[];
  value: number;
  onChange: (lengthIn: number) => void;
  className?: string;
}) {
  const last = options.length - 1;
  const index = Math.max(0, options.indexOf(value));

  return (
    <div className={cn("flex flex-col gap-3 px-1", className)}>
      <div
        className="grid"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((option, position) => {
          const active = position === index;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onChange(option)}
              aria-pressed={active}
              className={cn(
                "text-[10px] leading-none tabular-nums transition-colors",
                active
                  ? "text-[var(--text)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]",
              )}
            >
              {formatFeetInches(option)}
            </button>
          );
        })}
      </div>

      <Slider
        min={0}
        max={last}
        step={1}
        value={[index]}
        onValueChange={([next]) => {
          const pick = options[next];
          if (pick !== undefined && pick !== value) onChange(pick);
        }}
        label="Board length"
        valueText={formatFeetInches(value)}
        style={{ paddingInline: `${50 / options.length}%` }}
      />
    </div>
  );
}
