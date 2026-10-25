"use client";

import {
  Camera,
  Eye,
  EyeOff,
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
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          aria-pressed={active}
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-full transition duration-200",
            active
              ? "bg-[var(--ocean-soft)] text-[var(--ocean)]"
              : "text-[var(--text-secondary)] hover:bg-[color-mix(in_srgb,var(--text)_6%,transparent)] hover:text-[var(--text)]",
          )}
        >
          {children}
        </button>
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
  const detailsVisible = useStudioStore((state) => state.detailsVisible);
  const setView = useStudioStore((state) => state.setView);
  const toggleAutoRotate = useStudioStore((state) => state.toggleAutoRotate);
  const toggleDetails = useStudioStore((state) => state.toggleDetails);
  const { takeSnapshot } = useStudioActions();

  return (
    <div className="stage-dock pointer-events-none absolute inset-x-0 bottom-[92px] z-30 flex justify-center px-3 lg:bottom-4 lg:right-[396px] xl:right-[424px]">
      <div className="glass pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-[var(--hairline)] p-1 shadow-[0_14px_40px_-18px_rgba(0,0,0,0.35)] hide-scrollbar">
        {VIEWS.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              aria-label={`${item.label} view`}
              aria-pressed={active}
              className={cn(
                "flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition duration-200 sm:px-3",
                active
                  ? "bg-[var(--text)] text-[var(--bg)]"
                  : "text-[var(--text-secondary)] hover:bg-[color-mix(in_srgb,var(--text)_6%,transparent)] hover:text-[var(--text)]",
              )}
            >
              <Icon className="size-3.5" />
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          );
        })}

        <span className="mx-1 h-5 w-px shrink-0 bg-[var(--line)]" />

        <DockIcon
          label={detailsVisible ? "Hide detail points" : "Show detail points"}
          active={detailsVisible}
          onClick={toggleDetails}
        >
          {detailsVisible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
        </DockIcon>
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
        <DockIcon label="Save a snapshot" onClick={takeSnapshot}>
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
    </div>
  );
}
