"use client";

import type { ReactNode } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  ImageDown,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BoardGlyph, FinGlyph } from "@/components/studio/BoardGlyph";
import { useStudioStore } from "@/stores/studio-store";
import { useUiStore } from "@/stores/ui-store";
import {
  BOARD_LIST,
  BOARD_PRESETS,
  getBoardDimensions,
} from "@/features/surfboard/presets/boards";
import { TIMBER_LIST, TIMBER_SWATCH_GRADIENTS } from "@/features/surfboard/presets/timbers";
import { SURFACE_FINISH_LIST } from "@/features/surfboard/presets/finishes";
import { FIN_SETUP_LIST } from "@/features/surfboard/presets/fins";
import { getCompareVariants } from "@/lib/config";
import { useWoodSwatches } from "@/features/surfboard/materials/useWoodSwatches";
import { useStudioActions } from "@/hooks/useStudioActions";
import { cn, formatFeetInches } from "@/lib/utils";

function Section({
  title,
  meta,
  children,
}: {
  title: string;
  meta?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-[var(--line)] py-3 first:border-t-0 first:pt-0">
      <div className="mb-2.5 flex items-baseline justify-between gap-3">
        <h3 className="text-[12px] font-semibold tracking-[-0.01em] text-[var(--text)]">
          {title}
        </h3>
        {meta ? <span className="text-[10px] text-[var(--text-muted)]">{meta}</span> : null}
      </div>
      {children}
    </section>
  );
}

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
  const setSurface = useStudioStore((state) => state.setSurface);
  const setCompareEnabled = useStudioStore((state) => state.setCompareEnabled);
  const setCompareDimension = useStudioStore((state) => state.setCompareDimension);
  const setCompareVariant = useStudioStore((state) => state.setCompareVariant);
  const reset = useStudioStore((state) => state.reset);
  const setEnquiryOpen = useUiStore((state) => state.setEnquiryOpen);
  const pushToast = useUiStore((state) => state.pushToast);
  const swatches = useWoodSwatches();
  const { copyConfiguration, takeSnapshot } = useStudioActions();

  const preset = BOARD_PRESETS[config.board];
  const dims = getBoardDimensions(config.board, config.lengthIn);
  const variants = getCompareVariants(compare.dimension, config);
  const timber = TIMBER_LIST.find((item) => item.id === config.timber) ?? TIMBER_LIST[0];
  const surface =
    SURFACE_FINISH_LIST.find((item) => item.id === config.surface) ?? SURFACE_FINISH_LIST[0];
  const fins = FIN_SETUP_LIST.find((item) => item.id === config.fins) ?? FIN_SETUP_LIST[0];

  return (
    <div
      className={cn(
        "glass-panel flex h-full min-h-0 flex-col overflow-hidden rounded-[28px]",
        inSheet && "rounded-b-none border-x-0 border-b-0 shadow-none",
        className,
      )}
    >
      <div className="shrink-0 px-5 pb-3 pt-4">
        {inSheet && (
          <div className="mx-auto mb-4 h-1 w-9 rounded-full bg-[var(--line-strong)]" aria-hidden />
        )}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Configure
            </p>
            <h2 className="mt-1.5 truncate text-[24px] font-semibold leading-none tracking-[-0.04em]">
              {preset.name}
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={() => {
                reset();
                pushToast({
                  title: "Configuration reset",
                  description: "Back to the first concept study.",
                  tone: "info",
                });
              }}
              className="inline-flex h-7 items-center gap-1 rounded-full px-2 text-[10px] font-medium text-[var(--text-secondary)] transition hover:bg-[var(--surface-raised)] hover:text-[var(--text)]"
              aria-label="Reset configuration"
            >
              <RotateCcw className="size-3" />
              Reset
            </button>
            {inSheet && onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Collapse configurator"
                className="grid size-8 place-items-center rounded-full text-[var(--text-secondary)] transition hover:bg-[var(--surface-raised)] hover:text-[var(--text)]"
              >
                <ChevronDown className="size-4" />
              </button>
            )}
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2 text-[10px] text-[var(--text-muted)]">
          <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--ocean-soft)] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-[var(--ocean)]">
            Concept
          </span>
          <span className="truncate">{preset.tagline}</span>
        </div>
      </div>

      <div className="hide-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-4">
        <Section title="Shape" meta={`${preset.shortName} outline`}>
          <div className="grid grid-cols-3 gap-2">
            {BOARD_LIST.map((board) => {
              const active = config.board === board.id;
              const glyph =
                board.id === "fish" ? "fish" : board.id === "splinter" ? "splinter" : "gun";
              return (
                <button
                  key={board.id}
                  type="button"
                  onClick={() => setBoard(board.id)}
                  aria-pressed={active}
                  className={cn(
                    "relative flex h-[68px] flex-col items-center justify-center gap-1 rounded-[14px] border transition duration-200",
                    active
                      ? "border-[var(--text)] bg-[color-mix(in_srgb,var(--surface)_72%,transparent)]"
                      : "border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_48%,transparent)] hover:border-[var(--line-strong)]",
                  )}
                >
                  <BoardGlyph
                    variant={glyph}
                    className={cn(
                      "h-7 transition",
                      active ? "text-[var(--text)]" : "text-[var(--text-secondary)]",
                    )}
                  />
                  <span className="text-[10px] font-medium leading-none">{board.shortName}</span>
                  {active && (
                    <span className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-[var(--text)] text-[var(--bg)]">
                      <Check className="size-2.5" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </Section>

        <Section
          title="Length"
          meta={`${dims.widthIn.toFixed(1)}" wide · ${dims.thicknessIn.toFixed(1)}" thick`}
        >
          <div className="segmented grid grid-cols-3 gap-0.5 rounded-[12px] p-1">
            {preset.lengthOptions.map((length) => (
              <button
                key={length}
                type="button"
                onClick={() => setLength(length)}
                aria-pressed={config.lengthIn === length}
                className="h-8 rounded-[9px] text-[11px] font-medium tabular-nums text-[var(--text-secondary)] transition duration-200"
              >
                {formatFeetInches(length)}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Timber" meta={timber.shortName}>
          <div className="grid grid-cols-3 gap-2">
            {TIMBER_LIST.map((item) => {
              const active = config.timber === item.id;
              const swatch = swatches[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTimber(item.id)}
                  aria-pressed={active}
                  aria-label={item.name}
                  className="group text-left"
                >
                  <span
                    className={cn(
                      "relative block h-[48px] overflow-hidden rounded-[11px] border transition duration-200",
                      active
                        ? "border-[var(--text)] ring-1 ring-[var(--text)] ring-offset-2 ring-offset-[var(--surface)]"
                        : "border-[var(--line)] group-hover:border-[var(--line-strong)]",
                    )}
                  >
                    <span
                      aria-hidden
                      className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-[1.04]"
                      style={{
                        backgroundImage: swatch
                          ? `url(${swatch})`
                          : TIMBER_SWATCH_GRADIENTS[item.id],
                      }}
                    />
                    {active && (
                      <span className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-white/95 text-[#1d1d1f] shadow-sm">
                        <Check className="size-2.5" strokeWidth={3} />
                      </span>
                    )}
                  </span>
                  <span className="mt-1.5 block text-[10px] font-medium leading-none">
                    {item.shortName}
                  </span>
                </button>
              );
            })}
          </div>
        </Section>

        <Section title="Surface" meta={surface.name}>
          <div className="segmented grid grid-cols-3 gap-0.5 rounded-[12px] p-1">
            {SURFACE_FINISH_LIST.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSurface(item.id)}
                aria-pressed={config.surface === item.id}
                className="h-8 rounded-[9px] text-[11px] font-medium text-[var(--text-secondary)] transition duration-200"
              >
                {item.name}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Fins" meta={`${fins.count} fins`}>
          <div className="grid grid-cols-3 gap-2">
            {FIN_SETUP_LIST.map((item) => {
              const active = config.fins === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFins(item.id)}
                  aria-pressed={active}
                  className={cn(
                    "flex h-[54px] flex-col items-center justify-center gap-1 rounded-[13px] border transition duration-200",
                    active
                      ? "border-[var(--text)] bg-[color-mix(in_srgb,var(--surface)_72%,transparent)] text-[var(--text)]"
                      : "border-[var(--line)] text-[var(--text-secondary)] hover:border-[var(--line-strong)]",
                  )}
                >
                  <FinGlyph count={item.count} />
                  <span className="text-[10px] font-medium leading-none">{item.name}</span>
                </button>
              );
            })}
          </div>
        </Section>

        <div className="mt-1 flex items-center justify-between rounded-[14px] border border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_46%,transparent)] px-3.5 py-2.5">
          <div>
            <p className="text-[12px] font-medium leading-none">Compare</p>
            <p className="mt-1.5 text-[10px] leading-none text-[var(--text-muted)]">
              Place two studies side by side
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={compare.enabled}
            aria-label="Compare two configurations"
            onClick={() => setCompareEnabled(!compare.enabled)}
            className={cn(
              "relative h-[26px] w-[44px] shrink-0 rounded-full transition duration-200",
              compare.enabled ? "bg-[var(--ocean)]" : "bg-[var(--line-strong)]",
            )}
          >
            <span
              className={cn(
                "absolute top-[3px] size-5 rounded-full bg-white shadow-sm transition duration-200",
                compare.enabled ? "left-[21px]" : "left-[3px]",
              )}
            />
          </button>
        </div>

        {compare.enabled && (
          <div className="mt-2 space-y-2 rounded-[16px] border border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_46%,transparent)] p-3">
            <div className="segmented grid grid-cols-3 gap-0.5 rounded-[10px] p-0.5">
              {(["board", "timber", "fins"] as const).map((dimension) => (
                <button
                  key={dimension}
                  type="button"
                  onClick={() => setCompareDimension(dimension)}
                  aria-pressed={compare.dimension === dimension}
                  className="h-7 rounded-[8px] text-[10px] font-medium capitalize text-[var(--text-secondary)] transition"
                >
                  {dimension}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {variants.map((variant) => (
                <button
                  key={variant.value}
                  type="button"
                  onClick={() => setCompareVariant(variant.value)}
                  aria-pressed={compare.variant === variant.value}
                  className={cn(
                    "h-7 rounded-full border px-2.5 text-[10px] font-medium transition",
                    compare.variant === variant.value
                      ? "border-[var(--ocean)] bg-[var(--ocean-soft)] text-[var(--ocean)]"
                      : "border-[var(--line)] text-[var(--text-secondary)] hover:border-[var(--line-strong)]",
                  )}
                >
                  {variant.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_78%,transparent)] px-5 pb-3.5 pt-3 backdrop-blur-xl">
        <div className="flex items-baseline justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium">
              {formatFeetInches(config.lengthIn)} · {preset.shortName}
            </p>
            <p className="mt-0.5 truncate text-[10px] text-[var(--text-muted)]">
              {timber.shortName} · {surface.name} · {fins.name}
            </p>
          </div>
          <span className="shrink-0 text-[9px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]">
            Concept only
          </span>
        </div>

        <Button
          size="lg"
          className="mt-3 w-full justify-between"
          onClick={() => setEnquiryOpen(true)}
        >
          Enquire about this concept
          <ArrowUpRight className="size-4" />
        </Button>

        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={copyConfiguration}
            className="flex h-9 items-center justify-center gap-1.5 rounded-full border border-[var(--line)] text-[10px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--line-strong)] hover:text-[var(--text)]"
          >
            <Copy className="size-3.5" />
            Copy configuration
          </button>
          <button
            type="button"
            onClick={takeSnapshot}
            className="flex h-9 items-center justify-center gap-1.5 rounded-full border border-[var(--line)] text-[10px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--line-strong)] hover:text-[var(--text)]"
          >
            <ImageDown className="size-3.5" />
            Snapshot
          </button>
        </div>

        <p className="mt-3 text-[9px] leading-[1.55] text-[var(--text-muted)]">
          Independent concept by ANEN Builds. Not an official Tree to Sea product. No pricing or
          availability is represented.
        </p>
      </div>
    </div>
  );
}
