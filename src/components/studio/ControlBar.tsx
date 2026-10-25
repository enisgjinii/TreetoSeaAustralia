"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Camera,
  Check,
  ChevronDown,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useStudioStore } from "@/stores/studio-store";
import { useUiStore } from "@/stores/ui-store";
import { useStudioActions } from "@/hooks/useStudioActions";
import { resetStageCamera } from "@/features/surfboard/three/CameraRig";
import { FinSwatches } from "./FinSwatches";
import { FinToneSwatches } from "./FinToneSwatches";
import { FIN_SETUP_LIST } from "@/features/surfboard/presets/fins";
import { COMPARE_DIMENSIONS, type CompareDimension } from "@/features/surfboard/types";
import { getCompareVariants } from "@/lib/config";
import { cn } from "@/lib/utils";
import { springSoft } from "@/lib/motion";

type MenuId = "fins" | "compare";

const DIMENSION_LABEL: Record<CompareDimension, string> = {
  board: "Board",
  timber: "Timber",
  fins: "Fins",
};

function Divider({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("mx-0.5 h-5 w-px shrink-0 bg-[var(--line)]", className)} />
  );
}

function Chip({
  label,
  value,
  open,
  onToggle,
  children,
}: {
  label: string;
  value: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${label}: ${value}`}
        className={cn(
          "flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium transition-colors duration-200",
          open
            ? "bg-[var(--text)] text-[var(--bg)]"
            : "text-[var(--text-secondary)] hover:bg-[color-mix(in_srgb,var(--text)_7%,transparent)] hover:text-[var(--text)]",
        )}
      >
        <span className="max-w-[86px] truncate">{value}</span>
        <ChevronDown
          className={cn(
            "size-3 opacity-55 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <div className="absolute bottom-[calc(100%+12px)] left-1/2 z-50 -translate-x-1/2">
            <motion.div
              role="menu"
              aria-label={label}
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 5, scale: 0.985 }}
              transition={springSoft}
              className="w-[222px] rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-1.5 shadow-[0_24px_60px_-24px_rgba(15,20,22,0.45)]"
            >
              {children}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MiniSwitch({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-[26px] w-[44px] shrink-0 rounded-full transition-colors duration-300",
        checked ? "bg-[var(--switch-on)]" : "bg-[color-mix(in_srgb,var(--text)_16%,transparent)]",
      )}
    >
      <motion.span
        layout
        transition={springSoft}
        className={cn(
          "absolute top-[2px] size-[22px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.25)]",
          checked ? "left-[20px]" : "left-[2px]",
        )}
      />
    </button>
  );
}

function ActionButton({
  label,
  active = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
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
              ? "bg-[color-mix(in_srgb,var(--text)_10%,transparent)] text-[var(--text)]"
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

export function ControlBar({
  fullscreen,
  onToggleFullscreen,
}: {
  fullscreen: boolean;
  onToggleFullscreen: () => void;
}) {
  const [open, setOpen] = useState<MenuId | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const config = useStudioStore((state) => state.config);
  const compare = useStudioStore((state) => state.compare);
  const autoRotate = useStudioStore((state) => state.autoRotate);
  const setFins = useStudioStore((state) => state.setFins);
  const setFinTone = useStudioStore((state) => state.setFinTone);
  const toggleFinMark = useStudioStore((state) => state.toggleFinMark);
  const setCompareEnabled = useStudioStore((state) => state.setCompareEnabled);
  const setCompareDimension = useStudioStore((state) => state.setCompareDimension);
  const setCompareVariant = useStudioStore((state) => state.setCompareVariant);
  const reset = useStudioStore((state) => state.reset);
  const toggleAutoRotate = useStudioStore((state) => state.toggleAutoRotate);
  const sizeCompare = useStudioStore((state) => state.sizeCompare);
  const toggleSizeCompare = useStudioStore((state) => state.toggleSizeCompare);
  const dimmed = useUiStore((state) => state.cinematic === "playing");
  const setEnquiryOpen = useUiStore((state) => state.setEnquiryOpen);
  const pushToast = useUiStore((state) => state.pushToast);
  const { takeSnapshot } = useStudioActions();

  const fins = FIN_SETUP_LIST.find((item) => item.id === config.fins) ?? FIN_SETUP_LIST[0];
  const variants = getCompareVariants(compare.dimension, config);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!barRef.current?.contains(event.target as Node)) setOpen(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const toggle = (id: MenuId) => setOpen((current) => (current === id ? null : id));
  const pick = (fn: () => void) => {
    fn();
    setOpen(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 26, delay: 0.4 }}
      className={cn(
        "stage-dock pointer-events-none absolute inset-x-0 bottom-[92px] z-30 flex justify-center px-3 transition-opacity duration-500 lg:bottom-4",
        dimmed && "opacity-25",
      )}
    >
      <div
        ref={barRef}
        className="glass pointer-events-auto flex max-w-full items-center gap-0.5 rounded-full border border-[var(--hairline)] p-1 shadow-[0_14px_40px_-18px_rgba(0,0,0,0.35)]"
      >
        <div className="hidden items-center gap-0.5 lg:flex">
          <Chip
            label="Fins"
            value={fins.name}
            open={open === "fins"}
            onToggle={() => toggle("fins")}
          >
            <div className="px-1 pb-1.5">
              <FinSwatches value={config.fins} onChange={setFins} className="gap-1 py-3" />
              <p className="mt-1 text-[9px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Fin colour
              </p>
              <FinToneSwatches
                value={config.finTone}
                timber={config.timber}
                onChange={setFinTone}
                className="mt-2"
              />
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-[12px] text-[var(--text)]">Stamped mark</span>
                <MiniSwitch
                  checked={config.finMark}
                  label="Stamped fin mark"
                  onChange={() => toggleFinMark()}
                />
              </div>
            </div>
          </Chip>

          <Chip
            label="Compare"
            value="Compare"
            open={open === "compare"}
            onToggle={() => toggle("compare")}
          >
            <div className="px-1.5 py-1">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[12px] text-[var(--text)]">Side by side</span>
                <MiniSwitch
                  checked={compare.enabled}
                  label="Compare two configurations"
                  onChange={setCompareEnabled}
                />
              </div>

              <AnimatePresence initial={false}>
                {compare.enabled && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={springSoft}
                    className="overflow-hidden"
                  >
                    <p className="mt-3 text-[9px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      Against
                    </p>
                    <div className="mt-1.5 flex items-center gap-0.5 rounded-[10px] bg-[color-mix(in_srgb,var(--text)_5%,transparent)] p-[3px]">
                      {COMPARE_DIMENSIONS.map((dimension) => {
                        const active = compare.dimension === dimension;
                        return (
                          <button
                            key={dimension}
                            type="button"
                            onClick={() => setCompareDimension(dimension)}
                            aria-pressed={active}
                            className={cn(
                              "relative h-[24px] flex-1 rounded-[7px] text-[10px] font-medium transition-colors",
                              active ? "text-[var(--text)]" : "text-[var(--text-muted)]",
                            )}
                          >
                            {active && (
                              <motion.span
                                layoutId="control-bar-compare-dimension"
                                transition={springSoft}
                                className="absolute inset-0 rounded-[7px] bg-[var(--control)] shadow-[0_1px_2px_rgba(0,0,0,0.1)]"
                              />
                            )}
                            <span className="relative z-10">{DIMENSION_LABEL[dimension]}</span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {variants.map((variant) => {
                        const active = compare.variant === variant.value;
                        return (
                          <button
                            key={variant.value}
                            type="button"
                            onClick={() => pick(() => setCompareVariant(variant.value))}
                            aria-pressed={active}
                            className={cn(
                              "h-6 rounded-full px-2.5 text-[10px] font-medium transition-colors",
                              active
                                ? "bg-[var(--text)] text-[var(--bg)]"
                                : "bg-[color-mix(in_srgb,var(--text)_6%,transparent)] text-[var(--text-secondary)] hover:text-[var(--text)]",
                            )}
                          >
                            {variant.label}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Chip>

          <button
            type="button"
            role="checkbox"
            aria-checked={sizeCompare}
            aria-label="Compare sizes"
            onClick={toggleSizeCompare}
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition-colors duration-200",
              sizeCompare
                ? "bg-[var(--text)] text-[var(--bg)]"
                : "text-[var(--text-secondary)] hover:bg-[color-mix(in_srgb,var(--text)_7%,transparent)] hover:text-[var(--text)]",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "grid size-3.5 place-items-center rounded-[4px] border transition-colors",
                sizeCompare
                  ? "border-transparent bg-[var(--bg)]/25"
                  : "border-[var(--line-strong)]",
              )}
            >
              {sizeCompare && <Check className="size-2.5" strokeWidth={3.2} />}
            </span>
            Sizes
          </button>
        </div>

        <Divider className="hidden lg:block" />

        <ActionButton label="Auto-rotate" active={autoRotate} onClick={toggleAutoRotate}>
          <RotateCw className={cn("size-4", autoRotate && "animate-[spin_7s_linear_infinite]")} />
        </ActionButton>
        <ActionButton
          label="Reset"
          onClick={() => {
            reset();
            resetStageCamera();
            pushToast({
              title: "Studio reset",
              description: "Back to the first concept study.",
              tone: "info",
            });
          }}
        >
          <RotateCcw className="size-4" />
        </ActionButton>
        <ActionButton label="Export image or video" onClick={takeSnapshot}>
          <Camera className="size-4" />
        </ActionButton>
        <ActionButton
          label={fullscreen ? "Exit full screen" : "Full screen"}
          active={fullscreen}
          onClick={onToggleFullscreen}
        >
          {fullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
        </ActionButton>

        <button
          type="button"
          onClick={() => setEnquiryOpen(true)}
          className="ml-1 hidden h-8 items-center gap-1.5 rounded-full bg-[var(--text)] px-3.5 text-[11px] font-medium text-[var(--bg)] transition hover:brightness-110 lg:flex"
        >
          Enquire
          <ArrowUpRight className="size-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
