"use client";

import { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";

export function StageLoading({ subtle = false }: { subtle?: boolean }) {
  const { active, progress } = useProgress();
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (active || progress < 100) {
      setSettled(false);
      return;
    }
    const timer = window.setTimeout(() => setSettled(true), 650);
    return () => window.clearTimeout(timer);
  }, [active, progress]);

  if (settled) return null;

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 z-20 grid place-items-center transition-opacity duration-700 ${
        subtle ? "bg-transparent" : "bg-[color-mix(in_srgb,var(--stage-via)_45%,transparent)]"
      }`}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="relative h-[120px] w-[38px]">
          <div className="absolute inset-0 rounded-full border border-[color-mix(in_srgb,var(--text)_16%,transparent)]" />
          <div className="absolute inset-[5px] animate-pulse rounded-full bg-[linear-gradient(180deg,color-mix(in_srgb,var(--timber)_26%,transparent),color-mix(in_srgb,var(--ocean)_16%,transparent))]" />
        </div>
        <div className="flex items-center gap-3 text-[9px] uppercase tracking-[0.22em] text-[var(--text-muted)]">
          <span className="h-px w-8 bg-[var(--line-strong)]" />
          Shaping the board
          <span className="h-px w-8 bg-[var(--line-strong)]" />
        </div>
      </div>
    </div>
  );
}
