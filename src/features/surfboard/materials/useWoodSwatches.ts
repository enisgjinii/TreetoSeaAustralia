"use client";

import { useEffect, useState } from "react";
import type { TimberId } from "@/features/surfboard/types";
import { TIMBER_IDS } from "@/features/surfboard/types";
import { getWoodSwatch } from "./woodTextures";

export function useWoodSwatches() {
  const [swatches, setSwatches] = useState<Partial<Record<TimberId, string>>>({});

  useEffect(() => {
    let cancelled = false;
    const run = () => {
      const next: Partial<Record<TimberId, string>> = {};
      for (const id of TIMBER_IDS) {
        try {
          next[id] = getWoodSwatch(id);
        } catch {
          // A CSS gradient remains as the fallback.
        }
      }
      if (!cancelled) setSwatches(next);
    };
    const timer = window.setTimeout(run, 80);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  return swatches;
}
