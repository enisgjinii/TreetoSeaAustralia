"use client";

import { useId } from "react";
import type { CameraPreset } from "@/features/surfboard/types";
import { cn } from "@/lib/utils";

/** A fish outline with a swallow tail — one silhouette for every preset. */
const BOARD =
  "M12 2.2C15 2.2 17.1 6.6 17.2 11.3C17.3 15.7 16.3 19.3 14.5 21.1L12 18.7L9.5 21.1C7.7 19.3 6.7 15.7 6.8 11.3C6.9 6.6 9 2.2 12 2.2Z";

/** Rocker line: nose left, tail right, fin underneath. */
const PROFILE =
  "M3.2 14.4C6.4 11.2 10 10.2 13.4 10.6C16.4 11 19 12.2 20.8 13.8C19 15.2 16.4 15.9 13.4 16C10 16.2 6.4 15.8 3.2 14.4Z";

/**
 * Camera presets drawn as the board itself: three-quarter, deck with stringer,
 * rail profile, bottom with fins, and a grain close-up.
 */
export function ViewGlyph({ view, className }: { view: CameraPreset; className?: string }) {
  const clipId = useId();

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("size-5", className)}
    >
      {view === "hero" && (
        <g transform="rotate(-28 12 12)">
          <path d={BOARD} fill="currentColor" fillOpacity={0.06} />
          <path d={BOARD} />
          <path d="M9.6 5.4C8.8 8.4 8.7 11.6 9.2 14.6" opacity={0.5} />
        </g>
      )}

      {view === "deck" && (
        <>
          <path d={BOARD} fill="currentColor" fillOpacity={0.06} />
          <path d={BOARD} />
          <path d="M12 3.4V18.4" opacity={0.4} />
        </>
      )}

      {view === "profile" && (
        <>
          <path d={PROFILE} fill="currentColor" fillOpacity={0.07} />
          <path d={PROFILE} />
          <path d="M17.8 15.5C18.5 16.3 19 17.3 19.2 18.3C18.3 18 17.4 17.5 16.8 16.8" />
          <path d="M3.4 19H20.6" opacity={0.2} />
        </>
      )}

      {(view === "bottom" || view === "fins") && (
        <>
          <path d={BOARD} fill="currentColor" fillOpacity={0.06} />
          <path d={BOARD} />
          <path d="M12 3.4V15.6" opacity={0.32} />
          <path d="M8.9 14.1L9.4 19.4L11 15" />
          <path d="M15.1 14.1L14.6 19.4L13 15" />
        </>
      )}

      {view === "hand" && (
        <>
          <g transform="rotate(-90 12 12)">
            <path d={BOARD} fill="currentColor" fillOpacity={0.06} />
            <path d={BOARD} />
            <path d="M12 3.4V18.4" opacity={0.3} />
          </g>
          <path d="M7.4 2.6C6.4 6.6 6.6 11.2 7.9 14.8C8.7 17 10 18.8 11.7 20.2" opacity={0.55} />
        </>
      )}

      {view === "detail" && (
        <>
          <clipPath id={clipId}>
            <rect x="4.4" y="4.4" width="15.2" height="15.2" rx="4" />
          </clipPath>
          <rect
            x="4.4"
            y="4.4"
            width="15.2"
            height="15.2"
            rx="4"
            fill="currentColor"
            fillOpacity={0.05}
          />
          <g clipPath={`url(#${clipId})`}>
            <path d="M-1 21C4.6 17.2 10 11.6 13.2 3" opacity={0.6} />
            <path d="M2.4 23C8 19.2 13.6 13.8 17 5" opacity={0.34} />
            <path d="M-2.6 16.4C2.4 12.8 7.2 8 9.8 1.4" opacity={0.2} />
          </g>
          <rect x="4.4" y="4.4" width="15.2" height="15.2" rx="4" />
        </>
      )}
    </svg>
  );
}
