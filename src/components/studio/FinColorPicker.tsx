"use client";

import { useState, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

interface Hsv {
  h: number;
  s: number;
  v: number;
}

const HEX = /^[0-9a-f]{6}$/i;

export function hexToHsv(hex: string): Hsv {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d !== 0) {
    if (max === r) h = (g - b) / d;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  return { h, s: max === 0 ? 0 : d / max, v: max / 255 };
}

export function hsvToHex({ h, s, v }: Hsv) {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  const [r, g, b] =
    h < 60
      ? [c, x, 0]
      : h < 120
        ? [x, c, 0]
        : h < 180
          ? [0, c, x]
          : h < 240
            ? [0, x, c]
            : h < 300
              ? [x, 0, c]
              : [c, 0, x];
  const to = (k: number) =>
    Math.round((k + m) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * A custom fin colour: a saturation and brightness field, a hue rail and a hex
 * readout. Pointer-driven, so it looks and moves the same in every browser.
 */
export function FinColorPicker({
  color,
  onChange,
}: {
  color: string;
  onChange: (hex: string) => void;
}) {
  const picked = hexToHsv(color);
  // Hue has no meaning at zero saturation, so it is kept apart from the colour.
  const [hue, setHue] = useState(picked.h);
  const [draft, setDraft] = useState<string | null>(null);

  const emit = (next: Partial<Hsv>) => {
    const hsv = { h: hue, s: picked.s, v: picked.v, ...next };
    if (next.h !== undefined) setHue(next.h);
    onChange(hsvToHex(hsv));
  };

  const dragField = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    emit({
      s: clamp((event.clientX - rect.left) / rect.width),
      v: clamp(1 - (event.clientY - rect.top) / rect.height),
    });
  };

  const dragHue = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    emit({ h: clamp((event.clientX - rect.left) / rect.width) * 359 });
  };

  const capture = (drag: (event: PointerEvent<HTMLDivElement>) => void) => ({
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      drag(event);
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) drag(event);
    },
  });

  const onHex = (raw: string) => {
    const clean = raw.replace(/[^0-9a-f]/gi, "").slice(0, 6);
    setDraft(clean);
    if (HEX.test(clean)) {
      const hex = `#${clean.toLowerCase()}`;
      const hsv = hexToHsv(hex);
      if (hsv.s > 0) setHue(hsv.h);
      onChange(hex);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        {...capture(dragField)}
        role="slider"
        aria-label="Saturation and brightness"
        aria-valuenow={Math.round(picked.v * 100)}
        aria-valuetext={color}
        className="relative h-[120px] w-full cursor-crosshair touch-none rounded-[14px]"
        style={{
          background: `linear-gradient(to top, #000, rgba(0,0,0,0)), linear-gradient(to right, #fff, hsl(${hue} 100% 50%))`,
        }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute size-4 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-white shadow-[0_1px_4px_rgba(0,0,0,0.35)]"
          style={{ left: `${picked.s * 100}%`, bottom: `${picked.v * 100}%`, background: color }}
        />
      </div>

      <div
        {...capture(dragHue)}
        role="slider"
        aria-label="Hue"
        aria-valuenow={Math.round(hue)}
        className="relative h-3 w-full cursor-pointer touch-none rounded-full"
        style={{
          background: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)",
        }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_1px_4px_rgba(0,0,0,0.35)]"
          style={{ left: `${(hue / 360) * 100}%`, background: `hsl(${hue} 100% 50%)` }}
        />
      </div>

      <div className="flex items-center gap-2.5">
        <span
          aria-hidden
          className="size-7 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)]"
          style={{ background: color }}
        />
        <label
          className={cn(
            "flex h-7 flex-1 items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--text)_6%,transparent)] px-3 text-[11px] text-[var(--text)] focus-within:bg-[color-mix(in_srgb,var(--text)_10%,transparent)]",
          )}
        >
          <span className="text-[var(--text-muted)]">#</span>
          <input
            value={draft ?? color.slice(1).toUpperCase()}
            onChange={(event) => onHex(event.target.value)}
            onBlur={() => setDraft(null)}
            spellCheck={false}
            aria-label="Hex colour"
            maxLength={6}
            className="w-full bg-transparent uppercase tracking-[0.06em] outline-none"
          />
        </label>
      </div>
    </div>
  );
}
