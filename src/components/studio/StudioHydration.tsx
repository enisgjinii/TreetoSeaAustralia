"use client";

import { useEffect, useRef } from "react";
import {
  DEFAULT_COMPARE,
  DEFAULT_CONFIG,
  DEFAULT_VIEW,
  cameraSchema,
  compareSchema,
  configSchema,
  parseConfigSearchParams,
  serializeConfig,
  settledView,
} from "@/lib/config";
import { useStudioStore } from "@/stores/studio-store";
import { preloadReferenceModel } from "@/features/surfboard/three/SurfboardModel";

const STORAGE_KEY = "tts-studio-v1";
const PARAM_KEYS = [
  "board",
  "length",
  "timber",
  "fins",
  "finTone",
  "finColor",
  "finMark",
  "surface",
  "view",
  "compare",
];

export function StudioHydration() {
  const hydrate = useStudioStore((state) => state.hydrate);
  const config = useStudioStore((state) => state.config);
  const view = useStudioStore((state) => state.view);
  const compare = useStudioStore((state) => state.compare);
  const ready = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hasParams = PARAM_KEYS.some((key) => params.has(key));
    let payload: {
      config: typeof DEFAULT_CONFIG;
      view: typeof DEFAULT_VIEW;
      compare: typeof DEFAULT_COMPARE;
    } | null = null;

    if (hasParams) {
      payload = parseConfigSearchParams(params);
    } else {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as {
            config?: unknown;
            view?: unknown;
            compare?: unknown;
          };
          const nextConfig = configSchema.safeParse(parsed.config);
          const nextView = cameraSchema.safeParse(parsed.view);
          const nextCompare = compareSchema.safeParse(parsed.compare);
          if (nextConfig.success) {
            payload = {
              config: nextConfig.data,
              view: nextView.success ? settledView(nextView.data) : DEFAULT_VIEW,
              compare: nextCompare.success ? nextCompare.data : DEFAULT_COMPARE,
            };
          }
        }
      } catch {
        // Ignore malformed or unavailable storage.
      }
    }

    hydrate(payload ?? { config: DEFAULT_CONFIG, view: DEFAULT_VIEW, compare: DEFAULT_COMPARE });
    ready.current = true;
    preloadReferenceModel();
  }, [hydrate]);

  useEffect(() => {
    if (!ready.current) return;
    const timer = window.setTimeout(() => {
      // The fin close-up never reaches the address bar or a saved look.
      const savedView = settledView(view);
      const query = serializeConfig(config, savedView, compare);
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ config, view: savedView, compare }),
        );
      } catch {
        // Storage is a convenience, never a requirement.
      }
      const next = `${window.location.pathname}?${query}${window.location.hash}`;
      window.history.replaceState(null, "", next);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [config, view, compare]);

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      hydrate(parseConfigSearchParams(params));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [hydrate]);

  return null;
}
