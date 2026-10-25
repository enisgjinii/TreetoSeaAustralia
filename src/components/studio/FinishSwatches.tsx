"use client";

import { SURFACE_FINISH_LIST } from "@/features/surfboard/presets/finishes";
import { TIMBER_SWATCH_GRADIENTS } from "@/features/surfboard/presets/timbers";
import { useWoodSwatches } from "@/features/surfboard/materials/useWoodSwatches";
import type { SurfaceFinishId, TimberId } from "@/features/surfboard/types";
import { cn } from "@/lib/utils";
import { OptionSwatch } from "./OptionSwatch";

/** Sheen painted over the current grain — matte, satin, mirror. */
const SHEEN: Record<SurfaceFinishId, string> = {
  oil: "linear-gradient(180deg, rgba(255,255,255,0.10), rgba(0,0,0,0.12))",
  satin:
    "radial-gradient(120% 100% at 28% 14%, rgba(255,255,255,0.55), rgba(255,255,255,0.08) 46%, rgba(0,0,0,0.06))",
  gloss:
    "linear-gradient(145deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.35) 22%, rgba(255,255,255,0) 44%), radial-gradient(70% 50% at 72% 82%, rgba(255,255,255,0.4), transparent 70%)",
};

const SHORT_NAME: Record<SurfaceFinishId, string> = {
  oil: "Oil",
  satin: "Satin",
  gloss: "Gloss",
};

/**
 * Finish shown the way photographers show it: the same grain under a different
 * amount of light.
 */
export function FinishSwatches({
  value,
  timber,
  onChange,
  showLabels = true,
  className,
}: {
  value: SurfaceFinishId;
  timber: TimberId;
  onChange: (id: SurfaceFinishId) => void;
  showLabels?: boolean;
  className?: string;
}) {
  const swatches = useWoodSwatches();
  const grain = swatches[timber] ? `url(${swatches[timber]})` : TIMBER_SWATCH_GRADIENTS[timber];

  return (
    <div className={cn("flex items-start justify-between gap-2", className)}>
      {SURFACE_FINISH_LIST.map((item) => (
        <OptionSwatch
          key={item.id}
          active={item.id === value}
          onClick={() => onChange(item.id)}
          ariaLabel={item.name}
          label={showLabels ? SHORT_NAME[item.id] : undefined}
          className="flex-1"
        >
          <span
            aria-hidden
            className="absolute inset-0 rounded-full bg-cover bg-center"
            style={{ backgroundImage: grain }}
          />
          <span
            aria-hidden
            className="absolute inset-0 rounded-full"
            style={{ backgroundImage: SHEEN[item.id] }}
          />
        </OptionSwatch>
      ))}
    </div>
  );
}
