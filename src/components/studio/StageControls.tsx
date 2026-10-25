"use client";

import {
  Camera,
  Eye,
  Hand,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
  Sparkles,
  Sun,
  Waves,
  ArrowDownToLine,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { motion } from "motion/react";
import { useStudioStore } from "@/stores/studio-store";
import { useStudioActions } from "@/hooks/useStudioActions";
import { resetStageCamera } from "@/features/surfboard/three/CameraRig";
import { cn } from "@/lib/utils";
import type { CameraPreset } from "@/features/surfboard/types";

const VIEWS: Array<{ id: CameraPreset; label: string; icon: typeof Sparkles }> = [
  { id: "hero", label: "Hero", icon: Sparkles },
  { id: "deck", label: "Deck", icon: Sun },
  { id: "profile", label: "Profile", icon: Waves },
  { id: "bottom", label: "Bottom", icon: ArrowDownToLine },
  { id: "hand", label: "Hand", icon: Hand },
  { id: "detail", label: "Detail", icon: Eye },
];

function DockIcon({
  label,
  active = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <motion.button
          type="button"
          onClick={onClick}
          aria-label={label}
          aria-pressed={active}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 420, damping: 24 }}
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-full transition-colors duration-200",
            active
              ? "bg-[var(--ocean-soft)] text-[var(--ocean)]"
              : "text-[var(--text-secondary)] hover:bg-[color-mix(in_srgb,var(--text)_6%,transparent)] hover:text-[var(--text)]",
          )}
        >
          {children}
        </motion.button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function StageDock({
  fullscreen,
  onToggleFullscreen,
}: {
  fullscreen: boolean;
  onToggleFullscreen: () => void;
}) {
  const view = useStudioStore((state) => state.view);
  const autoRotate = useStudioStore((state) => state.autoRotate);
  const setView = useStudioStore((state) => state.setView);
  const toggleAutoRotate = useStudioStore((state) => state.toggleAutoRotate);
  const { takeSnapshot } = useStudioActions();

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 26, delay: 0.45 }}
      className="stage-dock pointer-events-none absolute inset-x-0 bottom-[92px] z-30 flex justify-center px-3 lg:bottom-4 lg:left-[380px] lg:right-[396px] xl:left-[452px] xl:right-[424px]"
    >
      <div className="glass pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-[var(--hairline)] p-1 shadow-[0_14px_40px_-18px_rgba(0,0,0,0.35)] hide-scrollbar">
        {VIEWS.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              aria-label={`${item.label} view`}
              aria-pressed={active}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 420, damping: 26 }}
              className={cn(
                "relative flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition-colors duration-200 sm:px-3.5",
                active
                  ? "text-[var(--bg)]"
                  : "text-[var(--text-secondary)] hover:bg-[color-mix(in_srgb,var(--text)_6%,transparent)] hover:text-[var(--text)]",
              )}
            >
              {active && (
                <motion.span
                  layoutId="stage-dock-active"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-[var(--text)]"
                />
              )}
              <Icon className="relative z-10 size-3.5" />
              <span className="relative z-10 hidden sm:inline">{item.label}</span>
            </motion.button>
          );
        })}

        <span className="mx-1 h-5 w-px shrink-0 bg-[var(--line)]" />

        <DockIcon label="Auto-rotate" active={autoRotate} onClick={toggleAutoRotate}>
          <RotateCw className={cn("size-4", autoRotate && "animate-[spin_7s_linear_infinite]")} />
        </DockIcon>
        <DockIcon
          label="Reset view"
          onClick={() => {
            setView("hero");
            resetStageCamera();
          }}
        >
          <RotateCcw className="size-4" />
        </DockIcon>
        <DockIcon label="Export image or video" onClick={takeSnapshot}>
          <Camera className="size-4" />
        </DockIcon>
        <DockIcon
          label={fullscreen ? "Exit full screen" : "Full screen"}
          active={fullscreen}
          onClick={onToggleFullscreen}
        >
          {fullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
        </DockIcon>
      </div>
    </motion.div>
  );
}
