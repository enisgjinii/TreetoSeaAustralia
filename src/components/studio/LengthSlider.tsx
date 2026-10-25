"use client";

import { useCallback, useRef } from "react";
import { cn, formatFeetInches } from "@/lib/utils";

/**
 * Board length as a ruler: every option printed along one line, with a dot per
 * stop. Drag anywhere on the line and the nearest stop is chosen; arrow keys
 * step through the same stops.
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
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const index = Math.max(0, options.indexOf(value));
  const last = options.length - 1;

  const pick = useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      if (!track || last < 1) return;
      const rect = track.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      // Dots sit at the centre of equal columns, so map onto that inner span.
      const inset = 0.5 / options.length;
      const span = 1 - inset * 2;
      const t = Math.min(1, Math.max(0, (ratio - inset) / span));
      const next = options[Math.round(t * last)];
      if (next !== undefined && next !== value) onChange(next);
    },
    [last, onChange, options, value],
  );

  const step = useCallback(
    (direction: number) => {
      const next = options[Math.min(last, Math.max(0, index + direction))];
      if (next !== undefined) onChange(next);
    },
    [index, last, onChange, options],
  );

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label="Board length"
      aria-valuemin={options[0]}
      aria-valuemax={options[last]}
      aria-valuenow={value}
      aria-valuetext={formatFeetInches(value)}
      onPointerDown={(event) => {
        dragging.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        pick(event.clientX);
      }}
      onPointerMove={(event) => {
        if (dragging.current) pick(event.clientX);
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
      onPointerCancel={() => {
        dragging.current = false;
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowUp") {
          event.preventDefault();
          step(1);
        } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
          event.preventDefault();
          step(-1);
        } else if (event.key === "Home") {
          event.preventDefault();
          onChange(options[0]);
        } else if (event.key === "End") {
          event.preventDefault();
          onChange(options[last]);
        }
      }}
      className={cn(
        "relative flex cursor-pointer touch-none select-none items-end justify-between rounded-full px-2 pb-1.5 pt-0.5 outline-none",
        "focus-visible:ring-2 focus-visible:ring-[var(--text)]/25",
        className,
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-[7px] h-px bg-[var(--line-strong)]"
        style={{ left: `${50 / options.length}%`, right: `${50 / options.length}%` }}
      />
      {options.map((option, position) => {
        const active = position === index;
        return (
          <span key={option} className="relative flex flex-1 flex-col items-center gap-1.5">
            <span
              className={cn(
                "text-[10px] leading-none tabular-nums transition-colors",
                active ? "text-[var(--text)]" : "text-[var(--text-muted)]",
              )}
            >
              {formatFeetInches(option)}
            </span>
            <span
              className={cn(
                "size-[5px] rounded-full transition-colors",
                active
                  ? "bg-[var(--text)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--text)_14%,transparent)]"
                  : "bg-[var(--line-strong)]",
              )}
            />
          </span>
        );
      })}
    </div>
  );
}
