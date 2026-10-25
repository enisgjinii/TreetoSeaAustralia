"use client";

import { create } from "zustand";
import type {
  BoardConfig,
  BoardId,
  CameraPreset,
  CompareDimension,
  CompareState,
  FinSetupId,
  FinToneId,
  HotspotId,
  SurfaceFinishId,
  TimberId,
} from "@/features/surfboard/types";
import {
  BOARD_PRESETS,
  getClosestLength,
  getDefaultLength,
} from "@/features/surfboard/presets/boards";
import {
  DEFAULT_COMPARE,
  DEFAULT_CONFIG,
  DEFAULT_VIEW,
  getCompareVariants,
  getDefaultCompareVariant,
  normalizeCompare,
  normalizeConfig,
  normalizeFinColor,
} from "@/lib/config";

interface StudioState {
  config: BoardConfig;
  view: CameraPreset;
  hotspot: HotspotId | null;
  hotspotReturnView: CameraPreset;
  finsReturnView: CameraPreset;
  compare: CompareState;
  autoRotate: boolean;
  detailsVisible: boolean;
  hydrated: boolean;
  /** Shows every length of the current shape side by side. */
  sizeCompare: boolean;
  setBoard: (board: BoardId) => void;
  setLength: (lengthIn: number) => void;
  setTimber: (timber: TimberId) => void;
  setFins: (fins: FinSetupId) => void;
  setFinTone: (finTone: FinToneId) => void;
  setFinColor: (finColor: string) => void;
  setFinLogo: (finLogo: string | null) => void;
  toggleFinMark: () => void;
  setSurface: (surface: SurfaceFinishId) => void;
  setView: (view: CameraPreset) => void;
  focusFins: () => void;
  releaseFins: () => void;
  openHotspot: (hotspot: HotspotId) => void;
  closeHotspot: () => void;
  toggleAutoRotate: () => void;
  toggleDetails: () => void;
  toggleCompare: () => void;
  toggleSizeCompare: () => void;
  setCompareEnabled: (enabled: boolean) => void;
  setCompareDimension: (dimension: CompareDimension) => void;
  setCompareVariant: (variant: string) => void;
  reset: () => void;
  hydrate: (payload: { config: BoardConfig; view: CameraPreset; compare: CompareState }) => void;
}

export const useStudioStore = create<StudioState>((set, get) => ({
  config: DEFAULT_CONFIG,
  view: DEFAULT_VIEW,
  hotspot: null,
  hotspotReturnView: DEFAULT_VIEW,
  finsReturnView: DEFAULT_VIEW,
  compare: DEFAULT_COMPARE,
  autoRotate: false,
  detailsVisible: true,
  hydrated: false,
  sizeCompare: false,

  setBoard: (board) => {
    const { config, compare } = get();
    const preset = BOARD_PRESETS[board];
    const nextConfig = normalizeConfig({
      ...config,
      board,
      lengthIn: getDefaultLength(board),
      fins: preset.defaultFins,
    });
    set({
      config: nextConfig,
      hotspot: null,
      view: "hero",
      compare: normalizeCompare(compare, nextConfig),
    });
  },

  setLength: (lengthIn) => {
    const { config, compare } = get();
    if (lengthIn === config.lengthIn) return;
    const nextConfig = normalizeConfig({ ...config, lengthIn });
    set({
      config: nextConfig,
      hotspot: null,
      compare: normalizeCompare(compare, nextConfig),
    });
  },

  setTimber: (timber) => {
    const { config, compare } = get();
    const nextConfig = { ...config, timber };
    set({ config: nextConfig, compare: normalizeCompare(compare, nextConfig) });
  },

  setFins: (fins) => {
    const { config, compare } = get();
    const nextConfig = { ...config, fins };
    set({ config: nextConfig, compare: normalizeCompare(compare, nextConfig) });
  },

  setFinTone: (finTone) => {
    const { config } = get();
    set({ config: { ...config, finTone, finColor: null } });
  },

  setFinColor: (finColor) => {
    const { config } = get();
    set({ config: { ...config, finColor: normalizeFinColor(finColor) } });
  },

  setFinLogo: (finLogo) => {
    const { config } = get();
    set({ config: { ...config, finLogo } });
  },

  toggleFinMark: () => {
    const { config } = get();
    set({ config: { ...config, finMark: !config.finMark } });
  },

  setSurface: (surface) => {
    const { config } = get();
    set({ config: { ...config, surface } });
  },

  setView: (view) => {
    set({
      view,
      hotspot: view === "detail" ? get().hotspot : null,
      autoRotate: false,
    });
  },

  focusFins: () => {
    const { sizeCompare, compare, view } = get();
    // The length line-up and the side-by-side pair own their own framing.
    if (sizeCompare || compare.enabled || view === "fins") return;
    set({ finsReturnView: view, view: "fins", hotspot: null, autoRotate: false });
  },

  releaseFins: () => {
    const { view, finsReturnView } = get();
    if (view !== "fins") return;
    set({
      view: finsReturnView === "fins" ? DEFAULT_VIEW : finsReturnView,
      autoRotate: false,
    });
  },

  openHotspot: (hotspot) => {
    const { view } = get();
    set({
      hotspot,
      hotspotReturnView: view === "detail" ? get().hotspotReturnView : view,
      view: "detail",
      autoRotate: false,
      detailsVisible: true,
    });
  },

  closeHotspot: () => {
    const { hotspotReturnView } = get();
    set({
      hotspot: null,
      view: hotspotReturnView === "detail" ? "hero" : hotspotReturnView,
      autoRotate: false,
    });
  },

  toggleAutoRotate: () => set((state) => ({ autoRotate: !state.autoRotate })),

  toggleDetails: () => set((state) => ({ detailsVisible: !state.detailsVisible })),

  toggleCompare: () => {
    const { compare, config } = get();
    if (compare.enabled) {
      set({ compare: { ...compare, enabled: false }, autoRotate: false });
      return;
    }
    const dimension = compare.dimension;
    const variant = getDefaultCompareVariant(dimension, config);
    set({
      compare: { enabled: true, dimension, variant },
      view: dimension === "timber" ? "deck" : dimension === "fins" ? "bottom" : "hero",
      hotspot: null,
      autoRotate: false,
      sizeCompare: false,
    });
  },

  toggleSizeCompare: () => {
    const { sizeCompare, compare } = get();
    set({
      sizeCompare: !sizeCompare,
      // One comparison at a time: the size line and side-by-side share the stage.
      compare: !sizeCompare ? { ...compare, enabled: false } : compare,
      autoRotate: false,
    });
  },

  setCompareEnabled: (enabled) => {
    const { compare, config } = get();
    if (!enabled) {
      set({
        compare: { ...compare, enabled: false },
        view: "hero",
        hotspot: null,
        autoRotate: false,
      });
      return;
    }
    const variant = getDefaultCompareVariant(compare.dimension, config);
    set({
      compare: { ...compare, enabled: true, variant },
      view:
        compare.dimension === "timber" ? "deck" : compare.dimension === "fins" ? "bottom" : "hero",
      hotspot: null,
      autoRotate: false,
      sizeCompare: false,
    });
  },

  setCompareDimension: (dimension) => {
    const { compare, config } = get();
    const variant = getDefaultCompareVariant(dimension, config);
    set({
      compare: { enabled: true, dimension, variant },
      view: dimension === "timber" ? "deck" : dimension === "fins" ? "bottom" : "hero",
      hotspot: null,
      autoRotate: false,
    });
  },

  setCompareVariant: (variant) => {
    const { compare, config } = get();
    const valid = getCompareVariants(compare.dimension, config).some(
      (item) => item.value === variant,
    );
    if (!valid) return;
    set({ compare: { ...compare, enabled: true, variant }, autoRotate: false });
  },

  reset: () => {
    set({
      config: DEFAULT_CONFIG,
      view: DEFAULT_VIEW,
      hotspot: null,
      hotspotReturnView: DEFAULT_VIEW,
      finsReturnView: DEFAULT_VIEW,
      compare: DEFAULT_COMPARE,
      autoRotate: false,
      detailsVisible: true,
      sizeCompare: false,
    });
  },

  hydrate: ({ config, view, compare }) => {
    const normalized = normalizeConfig(config);
    set({
      config: normalized,
      view,
      compare: normalizeCompare(compare, normalized),
      hydrated: true,
    });
  },
}));

export function selectCurrentDimensions(state: StudioState) {
  const preset = BOARD_PRESETS[state.config.board];
  const scale = state.config.lengthIn / preset.baseLengthIn;
  return {
    lengthIn: state.config.lengthIn,
    widthIn: preset.baseWidthIn * scale,
    thicknessIn: preset.baseThicknessIn * scale,
    scale,
  };
}

export function selectIsCompare(state: StudioState) {
  return state.compare.enabled;
}

export function getClosestValidLength(board: BoardId, lengthIn: number) {
  return getClosestLength(board, lengthIn);
}
