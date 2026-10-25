"use client";

import { motion } from "motion/react";
import { useStudioStore } from "@/stores/studio-store";
import { useUiStore } from "@/stores/ui-store";
import { cn, journeyVeil } from "@/lib/utils";

/** A plain text toggle with a dot: lit when on, quiet when off. */
function Toggle({
  label,
  checked,
  onToggle,
  className,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={cn(
        "flex items-center gap-1.5 font-medium transition-colors duration-200",
        checked ? "text-[var(--text)]" : "text-[var(--text-secondary)] hover:text-[var(--text)]",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full transition-colors",
          checked ? "bg-[var(--text)]" : "bg-[var(--line-strong)]",
        )}
      />
      {label}
    </button>
  );
}

export function ControlBar({
  fullscreen,
  onToggleFullscreen,
}: {
  fullscreen: boolean;
  onToggleFullscreen: () => void;
}) {
  const compare = useStudioStore((state) => state.compare);
  const setCompareEnabled = useStudioStore((state) => state.setCompareEnabled);
  const sizeCompare = useStudioStore((state) => state.sizeCompare);
  const toggleSizeCompare = useStudioStore((state) => state.toggleSizeCompare);
  const dimmed = useUiStore((state) => state.cinematic === "playing");

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 26, delay: 0.4 }}
      className={cn(
        "stage-dock pointer-events-none absolute inset-x-0 bottom-[92px] z-30 flex justify-center px-3 transition-[opacity,filter] duration-500 lg:bottom-4",
        dimmed && journeyVeil,
      )}
    >
      <div className="pointer-events-auto flex items-center gap-6 text-[11px]">
        <div className="hidden items-center gap-6 lg:flex">
          <Toggle
            label="Compare"
            checked={compare.enabled}
            onToggle={() => setCompareEnabled(!compare.enabled)}
          />
          <Toggle label="Sizes" checked={sizeCompare} onToggle={toggleSizeCompare} />
        </div>

        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={fullscreen ? "Exit full screen" : "Full screen"}
          className="flex items-center gap-1.5 font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text)]"
        >
          {fullscreen ? "Exit" : "Full screen"}
        </button>
      </div>
    </motion.div>
  );
}
