"use client";

import type { ReactNode } from "react";
import { useId } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Camera, ChevronDown, Download, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStudioStore } from "@/stores/studio-store";
import { useUiStore } from "@/stores/ui-store";
import { BOARD_LIST, BOARD_PRESETS } from "@/features/surfboard/presets/boards";
import { TIMBER_LIST } from "@/features/surfboard/presets/timbers";
import { SURFACE_FINISH_LIST } from "@/features/surfboard/presets/finishes";
import { FIN_SETUP_LIST } from "@/features/surfboard/presets/fins";
import { FIN_TONES } from "@/features/surfboard/presets/finTones";
import { COMPARE_DIMENSIONS, type CompareDimension } from "@/features/surfboard/types";
import { getCompareVariants } from "@/lib/config";
import { useStudioActions } from "@/hooks/useStudioActions";
import { cn, formatFeetInches } from "@/lib/utils";
import { fadeUp, springSoft, springSettle, stagger } from "@/lib/motion";
import { TimberSwatches } from "./TimberSwatches";
import { FinToneSwatches } from "./FinToneSwatches";

type Option<T extends string | number> = { value: T; label: string };

/** One line of the panel: title on the left, control on the right. */
function Row({ label, hint, children }: { label: string; hint?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex min-h-[52px] flex-col items-center justify-center gap-3 text-center">
      <div className="min-w-0">
        <p className="truncate text-[13px] leading-[1.2] text-[var(--text)]">{label}</p>
        {hint ? (
          <p className="mt-1 truncate text-[11px] leading-[1.2] text-[var(--text-muted)]">{hint}</p>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function Segmented<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: Array<Option<T>>;
  onChange: (value: T) => void;
}) {
  // Unique per instance so the panel and the mobile sheet never share a pill.
  const instance = useId();
  return (
    <div className="flex shrink-0 items-center gap-0.5 rounded-[10px] bg-[color-mix(in_srgb,var(--text)_5%,transparent)] p-[3px]">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              "relative h-[26px] rounded-[8px] px-2.5 text-[11px] font-medium transition-colors duration-200",
              active
                ? "text-[var(--text)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]",
            )}
          >
            {active && (
              <motion.span
                layoutId={`segment-${instance}`}
                transition={springSoft}
                className="absolute inset-0 rounded-[8px] bg-[var(--control)] shadow-[0_1px_2px_rgba(0,0,0,0.1)]"
              />
            )}
            <span className="relative z-10">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function Switch({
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
        "relative h-[30px] w-[50px] shrink-0 rounded-full transition-colors duration-300",
        checked ? "bg-[var(--switch-on)]" : "bg-[color-mix(in_srgb,var(--text)_16%,transparent)]",
      )}
    >
      <motion.span
        layout
        transition={springSoft}
        className={cn(
          "absolute top-[2px] size-[26px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.25)]",
          checked ? "left-[22px]" : "left-[2px]",
        )}
      />
    </button>
  );
}

const COMPARE_OPTIONS: Array<Option<CompareDimension>> = COMPARE_DIMENSIONS.map((dimension) => ({
  value: dimension,
  label: dimension === "board" ? "Board" : dimension === "timber" ? "Timber" : "Fins",
}));

export function Configurator({
  className,
  inSheet = false,
  onClose,
}: {
  className?: string;
  inSheet?: boolean;
  onClose?: () => void;
}) {
  const config = useStudioStore((state) => state.config);
  const compare = useStudioStore((state) => state.compare);
  const setBoard = useStudioStore((state) => state.setBoard);
  const setLength = useStudioStore((state) => state.setLength);
  const setTimber = useStudioStore((state) => state.setTimber);
  const setFins = useStudioStore((state) => state.setFins);
  const setFinTone = useStudioStore((state) => state.setFinTone);
  const setFinColor = useStudioStore((state) => state.setFinColor);
  const toggleFinMark = useStudioStore((state) => state.toggleFinMark);
  const setSurface = useStudioStore((state) => state.setSurface);
  const setCompareEnabled = useStudioStore((state) => state.setCompareEnabled);
  const setCompareDimension = useStudioStore((state) => state.setCompareDimension);
  const setCompareVariant = useStudioStore((state) => state.setCompareVariant);
  const reset = useStudioStore((state) => state.reset);
  const setEnquiryOpen = useUiStore((state) => state.setEnquiryOpen);
  const pushToast = useUiStore((state) => state.pushToast);
  const { copyConfiguration, takeSnapshot } = useStudioActions();

  const preset = BOARD_PRESETS[config.board];
  const variants = getCompareVariants(compare.dimension, config);
  const timber = TIMBER_LIST.find((item) => item.id === config.timber) ?? TIMBER_LIST[0];

  return (
    <div
      className={cn(
        "flex h-full min-h-0 flex-col overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] shadow-[0_30px_80px_-30px_rgba(15,20,22,0.28)]",
        inSheet && "rounded-b-none border-x-0 border-b-0 shadow-none",
        className,
      )}
    >
      <div className="shrink-0 px-5 pb-1 pt-5">
        {inSheet && (
          <motion.div
            initial={{ opacity: 0, scaleX: 0.4 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={springSettle}
            aria-hidden
            className="mx-auto mb-4 h-1 w-9 rounded-full bg-[var(--line-strong)]"
          />
        )}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[21px] font-semibold leading-tight tracking-[-0.025em]">
              Configure your board
            </h2>
            <p className="mt-1.5 text-[12px] text-[var(--text-muted)]">
              Customise the details to make it yours.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={springSoft}
              onClick={() => {
                reset();
                pushToast({
                  title: "Configuration reset",
                  description: "Back to the first concept study.",
                  tone: "info",
                });
              }}
              aria-label="Reset configuration"
              title="Reset"
              className="grid size-8 place-items-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[color-mix(in_srgb,var(--text)_6%,transparent)] hover:text-[var(--text)]"
            >
              <RotateCcw className="size-3.5" />
            </motion.button>
            {inSheet && onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Collapse configurator"
                className="grid size-8 place-items-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[color-mix(in_srgb,var(--text)_6%,transparent)] hover:text-[var(--text)]"
              >
                <ChevronDown className="size-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <motion.div
        variants={stagger(0.05, 0.08)}
        initial="hidden"
        animate="show"
        className="hide-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-4"
      >
        <motion.div variants={fadeUp}>
          <Row label="Shape">
            <Segmented
              value={config.board}
              options={BOARD_LIST.map((board) => ({ value: board.id, label: board.shortName }))}
              onChange={setBoard}
            />
          </Row>

          <Row label="Length">
            <Segmented
              value={config.lengthIn}
              options={preset.lengthOptions.map((length) => ({
                value: length,
                label: formatFeetInches(length),
              }))}
              onChange={setLength}
            />
          </Row>

          <div className="py-2">
            <div className="flex flex-col items-center gap-1.5 text-center">
              <p className="text-[13px] leading-none text-[var(--text)]">Timber</p>
              <p className="text-[11px] leading-none text-[var(--text-muted)]">
                {timber.shortName}
              </p>
            </div>
            <TimberSwatches value={config.timber} onChange={setTimber} className="mt-3" />
          </div>

          <Row label="Surface finish">
            <Segmented
              value={config.surface}
              options={SURFACE_FINISH_LIST.map((item) => ({
                value: item.id,
                label: item.name === "Natural Oil" ? "Oil" : item.name,
              }))}
              onChange={setSurface}
            />
          </Row>

          <Row label="Fins">
            <Segmented
              value={config.fins}
              options={FIN_SETUP_LIST.map((item) => ({ value: item.id, label: item.name }))}
              onChange={setFins}
            />
          </Row>

          <div className="py-2">
            <div className="flex flex-col items-center gap-1.5 text-center">
              <p className="text-[13px] leading-none text-[var(--text)]">Fin colour</p>
              <p className="text-[11px] leading-none text-[var(--text-muted)]">
                {config.finColor ? "Custom" : FIN_TONES[config.finTone].name}
              </p>
            </div>
            <FinToneSwatches
              value={config.finTone}
              timber={config.timber}
              customColor={config.finColor}
              onChange={setFinTone}
              onCustomColor={setFinColor}
              className="mt-3"
            />
          </div>

          <Row
            label="Fin mark"
            hint={config.finMark ? "Stamped on both faces." : "A small stamp near the base."}
          >
            <Switch
              checked={config.finMark}
              label="Stamped fin mark"
              onChange={() => toggleFinMark()}
            />
          </Row>
        </motion.div>

        <motion.div variants={fadeUp} className="mt-1 border-t border-[var(--line)] pt-1">
          <Row label="Compare" hint="View this board alongside another design.">
            <Switch
              checked={compare.enabled}
              label="Compare two configurations"
              onChange={setCompareEnabled}
            />
          </Row>
          <AnimatePresence initial={false}>
            {compare.enabled && (
              <motion.div
                key="compare-panel"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={springSettle}
                className="overflow-hidden"
              >
                <div className="pb-2">
                  <Row label="Against">
                    <Segmented
                      value={compare.dimension}
                      options={COMPARE_OPTIONS}
                      onChange={setCompareDimension}
                    />
                  </Row>
                  <div className="flex flex-wrap gap-1.5">
                    {variants.map((variant) => {
                      const active = compare.variant === variant.value;
                      return (
                        <motion.button
                          key={variant.value}
                          type="button"
                          onClick={() => setCompareVariant(variant.value)}
                          aria-pressed={active}
                          whileTap={{ scale: 0.96 }}
                          transition={springSoft}
                          className={cn(
                            "h-7 rounded-full px-3 text-[11px] font-medium transition-colors",
                            active
                              ? "bg-[var(--text)] text-[var(--bg)]"
                              : "bg-[color-mix(in_srgb,var(--text)_6%,transparent)] text-[var(--text-secondary)] hover:text-[var(--text)]",
                          )}
                        >
                          {variant.label}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>

      <div className="shrink-0 border-t border-[var(--line)] px-5 pb-4 pt-4">
        <Button size="lg" className="w-full justify-between" onClick={() => setEnquiryOpen(true)}>
          Enquire about this concept
          <ArrowUpRight className="size-4" />
        </Button>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <motion.button
            type="button"
            onClick={copyConfiguration}
            whileTap={{ scale: 0.97 }}
            transition={springSoft}
            className="flex h-11 items-center justify-center gap-2 rounded-full bg-[color-mix(in_srgb,var(--text)_6%,transparent)] text-[11px] font-medium text-[var(--text)] transition-colors hover:bg-[color-mix(in_srgb,var(--text)_9%,transparent)]"
          >
            <Download className="size-3.5" strokeWidth={1.7} />
            Save configuration
          </motion.button>
          <motion.button
            type="button"
            onClick={takeSnapshot}
            whileTap={{ scale: 0.97 }}
            transition={springSoft}
            className="flex h-11 items-center justify-center gap-2 rounded-full bg-[color-mix(in_srgb,var(--text)_6%,transparent)] text-[11px] font-medium text-[var(--text)] transition-colors hover:bg-[color-mix(in_srgb,var(--text)_9%,transparent)]"
          >
            <Camera className="size-3.5" strokeWidth={1.7} />
            Export
          </motion.button>
        </div>
        <p className="mt-3 text-center text-[9px] leading-relaxed text-[var(--text-muted)]">
          Independent concept · Not an official Tree to Sea product
        </p>
      </div>
    </div>
  );
}
