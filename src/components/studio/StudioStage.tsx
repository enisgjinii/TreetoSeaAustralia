"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { StageLoading } from "./StageLoading";
import { ControlBar } from "./ControlBar";
import { ShapeRail } from "./ShapeRail";
import { ViewRail } from "./ViewRail";
import { StageIntro } from "./StageIntro";
import { MobileSheet } from "./MobileSheet";
import { getComparisonConfig } from "@/lib/config";
import { useStudioStore } from "@/stores/studio-store";
import { useUiStore } from "@/stores/ui-store";
import { PlayExperience } from "./PlayExperience";
import { BOARD_PRESETS } from "@/features/surfboard/presets/boards";
import { TIMBER_PRESETS } from "@/features/surfboard/presets/timbers";
import { FIN_SETUPS } from "@/features/surfboard/presets/fins";
import { springSettle, springSoft } from "@/lib/motion";
import { cn, formatFeetInches, journeyVeil } from "@/lib/utils";

const SurfboardCanvas = dynamic(() => import("@/features/surfboard/three/SurfboardCanvas"), {
  ssr: false,
  loading: () => <StageLoading />,
});

export function StudioStage() {
  const config = useStudioStore((state) => state.config);
  const compare = useStudioStore((state) => state.compare);
  const sizeCompare = useStudioStore((state) => state.sizeCompare);
  const setLength = useStudioStore((state) => state.setLength);
  const cinematic = useUiStore((state) => state.cinematic);
  const dimmed = cinematic === "playing";
  const stageRef = useRef<HTMLElement>(null);
  const [fullscreen, setFullscreen] = useState(false);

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

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="stage-canvas absolute inset-0 z-10"
      >
        <SurfboardCanvas />
      </motion.div>

      <StageIntro config={config} />

      <ShapeRail />

      <ViewRail />

      <AnimatePresence>
        {compare.enabled && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={springSettle}
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-[148px] z-20 hidden justify-center gap-2 px-4 transition-[opacity,filter] duration-500 sm:flex lg:bottom-[84px]",
              dimmed && journeyVeil,
            )}
          >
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
            ].map((item, index) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...springSoft, delay: index * 0.06 }}
                className="glass flex items-center gap-2 rounded-full border border-[var(--hairline)] px-3 py-1.5 text-[10px] font-medium text-[var(--text-secondary)] shadow-[0_8px_24px_-16px_rgba(0,0,0,0.3)]"
              >
                <span className="size-1.5 rounded-full" style={{ background: item.swatch }} />
                <span className="uppercase tracking-[0.12em] text-[var(--text-muted)]">
                  {item.label}
                </span>
                <span className="text-[var(--text)]">{item.detail}</span>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {sizeCompare && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={springSettle}
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-[148px] z-20 flex justify-center px-4 transition-[opacity,filter] duration-500 lg:bottom-[84px]",
              dimmed && journeyVeil,
            )}
          >
            <div className="glass pointer-events-auto flex items-center gap-0.5 rounded-full border border-[var(--hairline)] p-1 shadow-[0_8px_24px_-16px_rgba(0,0,0,0.3)]">
              {BOARD_PRESETS[config.board].lengthOptions.map((length) => {
                const active = config.lengthIn === length;
                return (
                  <button
                    key={length}
                    type="button"
                    onClick={() => setLength(length)}
                    aria-pressed={active}
                    className={cn(
                      "h-7 rounded-full px-3 text-[10px] font-medium tabular-nums transition-colors",
                      active
                        ? "bg-[var(--text)] text-[var(--bg)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text)]",
                    )}
                  >
                    {formatFeetInches(length)}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none absolute bottom-[92px] left-4 z-30 lg:bottom-5 lg:left-5">
        <PlayExperience />
      </div>

      <ControlBar fullscreen={fullscreen} onToggleFullscreen={toggleFullscreen} />
      <MobileSheet />
    </section>
  );
}
