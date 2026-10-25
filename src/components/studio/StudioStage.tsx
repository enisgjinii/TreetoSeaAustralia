"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { StageLoading } from "./StageLoading";
import { StageDock } from "./StageControls";
import { HotspotCard } from "./HotspotCard";
import { MobileSheet } from "./MobileSheet";
import { Configurator } from "./Configurator";
import { HotspotLayer } from "@/features/surfboard/three/HotspotMarkers";
import { getComparisonConfig } from "@/lib/config";
import { useStudioStore } from "@/stores/studio-store";
import { BOARD_PRESETS, getBoardDimensions } from "@/features/surfboard/presets/boards";
import { TIMBER_PRESETS } from "@/features/surfboard/presets/timbers";
import { FIN_SETUPS } from "@/features/surfboard/presets/fins";
import { formatFeetInches } from "@/lib/utils";

const SurfboardCanvas = dynamic(
  () => import("@/features/surfboard/three/SurfboardCanvas"),
  {
    ssr: false,
    loading: () => <StageLoading />,
  },
);

export function StudioStage() {
  const config = useStudioStore((state) => state.config);
  const compare = useStudioStore((state) => state.compare);
  const stageRef = useRef<HTMLElement>(null);
  const [fullscreen, setFullscreen] = useState(false);

  const preset = BOARD_PRESETS[config.board];
  const dims = getBoardDimensions(config.board, config.lengthIn);
  const compareConfig = getComparisonConfig(config, compare);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const element = stageRef.current;
    if (!element) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await element.requestFullscreen();
      }
    } catch {
      // Some browsers decline full screen without a direct gesture.
    }
  }, []);

  return (
    <section
      ref={stageRef}
      id="studio"
      aria-labelledby="studio-title"
      className="stage-frame stage-surface relative h-full overflow-hidden"
    >
      <h2 id="studio-title" className="sr-only">
        Interactive surfboard concept studio
      </h2>

      <div className="stage-canvas absolute inset-0 lg:right-[396px] xl:right-[424px]">
        <SurfboardCanvas />
      </div>

      <HotspotLayer />

      <div className="pointer-events-none absolute left-5 top-5 z-20 max-w-[320px] sm:left-8 sm:top-8 lg:max-w-[380px]">
        <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.15em] text-[var(--text-muted)]">
          <span className="size-1.5 rounded-full bg-[var(--ocean)]" />
          The Studio · Concept study
        </div>
        <h1 className="mt-2.5 text-[36px] font-semibold leading-[0.95] tracking-[-0.05em] text-[var(--text)] sm:text-[48px] lg:text-[56px] xl:text-[64px]">
          {preset.name}
        </h1>
        <p className="mt-3 max-w-[30ch] text-[14px] leading-[1.6] text-[var(--text-secondary)] sm:text-[15px]">
          {preset.tagline}
        </p>
        <p className="mt-3 text-[12px] tabular-nums tracking-[0.01em] text-[var(--text-muted)]">
          {formatFeetInches(config.lengthIn)} · {dims.widthIn.toFixed(1)}&quot; wide ·{" "}
          {dims.thicknessIn.toFixed(1)}&quot; thick
        </p>
      </div>

      {compare.enabled && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[84px] z-20 hidden justify-center gap-2 px-4 sm:flex lg:right-[396px] xl:right-[424px]">
          {[
            {
              label: "Current",
              detail: `${BOARD_PRESETS[config.board].shortName} · ${TIMBER_PRESETS[config.timber].shortName} · ${FIN_SETUPS[config.fins].name}`,
              swatch: TIMBER_PRESETS[config.timber].base,
            },
            {
              label: "Compare",
              detail: `${BOARD_PRESETS[compareConfig.board].shortName} · ${TIMBER_PRESETS[compareConfig.timber].shortName} · ${FIN_SETUPS[compareConfig.fins].name}`,
              swatch: TIMBER_PRESETS[compareConfig.timber].base,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="glass flex items-center gap-2 rounded-full border border-[var(--hairline)] px-3 py-1.5 text-[10px] font-medium text-[var(--text-secondary)] shadow-[0_8px_24px_-16px_rgba(0,0,0,0.3)]"
            >
              <span className="size-1.5 rounded-full" style={{ background: item.swatch }} />
              <span className="uppercase tracking-[0.12em] text-[var(--text-muted)]">
                {item.label}
              </span>
              <span className="text-[var(--text)]">{item.detail}</span>
            </div>
          ))}
        </div>
      )}

      <div className="pointer-events-none absolute bottom-4 left-5 z-20 hidden items-center gap-2 text-[10px] text-[var(--text-muted)] xl:flex">
        <span className="h-px w-6 bg-[var(--line-strong)]" />
        Drag to orbit · Scroll to zoom
      </div>

      <StageDock fullscreen={fullscreen} onToggleFullscreen={toggleFullscreen} />
      <HotspotCard />
      <MobileSheet />

      <aside className="stage-panel absolute bottom-3 right-3 top-3 z-40 hidden w-[380px] lg:block xl:w-[408px]">
        <Configurator />
      </aside>
    </section>
  );
}
