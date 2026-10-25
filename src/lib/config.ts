import { z } from "zod";
import {
  BOARD_IDS,
  CAMERA_PRESET_IDS,
  COMPARE_DIMENSIONS,
  FIN_SETUP_IDS,
  FIN_TONE_IDS,
  SURFACE_FINISH_IDS,
  TIMBER_IDS,
  type BoardConfig,
  type BoardId,
  type CameraPreset,
  type CompareDimension,
  type CompareState,
} from "@/features/surfboard/types";
import {
  BOARD_PRESETS,
  getClosestLength,
  getDefaultLength,
} from "@/features/surfboard/presets/boards";
import { FIN_SETUPS } from "@/features/surfboard/presets/fins";
import { FIN_TONES } from "@/features/surfboard/presets/finTones";
import { SURFACE_FINISHES } from "@/features/surfboard/presets/finishes";
import { TIMBER_PRESETS } from "@/features/surfboard/presets/timbers";
import { formatFeetInches } from "@/lib/utils";

export const configSchema = z
  .object({
    board: z.enum(BOARD_IDS),
    lengthIn: z.number().int().min(68).max(110),
    timber: z.enum(TIMBER_IDS),
    fins: z.enum(FIN_SETUP_IDS),
    finTone: z.enum(FIN_TONE_IDS).catch("timber"),
    finColor: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .nullable()
      .catch(null),
    finLogo: z.string().nullable().catch(null),
    finMark: z.boolean().default(false),
    surface: z.enum(SURFACE_FINISH_IDS),
  })
  .superRefine((value, ctx) => {
    const preset = BOARD_PRESETS[value.board];
    if (!preset.lengthOptions.includes(value.lengthIn)) {
      ctx.addIssue({
        code: "custom",
        path: ["lengthIn"],
        message: "Length is not available for this board.",
      });
    }
  });

export const cameraSchema = z.enum(CAMERA_PRESET_IDS);
export const compareDimensionSchema = z.enum(COMPARE_DIMENSIONS);
export const compareSchema = z.object({
  enabled: z.boolean(),
  dimension: compareDimensionSchema,
  variant: z.string().max(40),
});

export const DEFAULT_CONFIG: BoardConfig = {
  board: "splinter",
  lengthIn: 86,
  timber: "natural",
  fins: "thruster",
  finTone: "timber",
  finColor: null,
  finLogo: null,
  finMark: false,
  surface: "satin",
};

export const DEFAULT_VIEW: CameraPreset = "hero";

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

/** A hand-picked fin colour, validated at every entrance to the app. */
export function normalizeFinColor(color: string | null | undefined): string | null {
  return color && HEX_COLOR.test(color) ? color.toLowerCase() : null;
}

/**
 * The fin close-up is a temporary camera move, so links, saved looks and copied
 * specs always carry the settled view instead.
 */
export function settledView(
  view: CameraPreset,
  fallback: CameraPreset = DEFAULT_VIEW,
): CameraPreset {
  return view === "fins" ? fallback : view;
}

export const DEFAULT_COMPARE: CompareState = {
  enabled: false,
  dimension: "timber",
  variant: "cedar",
};

export function isValidLength(board: BoardId, lengthIn: number) {
  return BOARD_PRESETS[board].lengthOptions.includes(lengthIn);
}

export function normalizeConfig(config: BoardConfig): BoardConfig {
  const preset = BOARD_PRESETS[config.board];
  return {
    ...config,
    lengthIn: isValidLength(config.board, config.lengthIn)
      ? config.lengthIn
      : getClosestLength(config.board, config.lengthIn ?? preset.defaultLengthIn),
  };
}

export function getCompareVariants(
  dimension: CompareDimension,
  config: BoardConfig,
): Array<{ value: string; label: string }> {
  if (dimension === "board") {
    return BOARD_IDS.filter((id) => id !== config.board).map((id) => ({
      value: id,
      label: BOARD_PRESETS[id].shortName,
    }));
  }
  if (dimension === "timber") {
    return TIMBER_IDS.filter((id) => id !== config.timber).map((id) => ({
      value: id,
      label: TIMBER_PRESETS[id].shortName,
    }));
  }
  return FIN_SETUP_IDS.filter((id) => id !== config.fins).map((id) => ({
    value: id,
    label: FIN_SETUPS[id].name,
  }));
}

export function getDefaultCompareVariant(dimension: CompareDimension, config: BoardConfig) {
  return getCompareVariants(dimension, config)[0]?.value ?? "";
}

export function normalizeCompare(compare: CompareState, config: BoardConfig): CompareState {
  if (!compare.enabled) return compare;
  const variants = getCompareVariants(compare.dimension, config);
  if (variants.length === 0) {
    return { ...compare, enabled: false };
  }
  if (!variants.some((v) => v.value === compare.variant)) {
    return { ...compare, variant: variants[0].value };
  }
  return compare;
}

export function getComparisonConfig(config: BoardConfig, compare: CompareState): BoardConfig {
  if (!compare.enabled) return config;
  if (compare.dimension === "board") {
    const board = compare.variant as BoardId;
    return normalizeConfig({
      ...config,
      board,
      lengthIn: getClosestLength(board, config.lengthIn),
    });
  }
  if (compare.dimension === "timber") {
    return { ...config, timber: compare.variant as BoardConfig["timber"] };
  }
  return { ...config, fins: compare.variant as BoardConfig["fins"] };
}

export function getComparisonLabel(config: BoardConfig, compare: CompareState) {
  if (!compare.enabled) return null;
  const other = getComparisonConfig(config, compare);
  if (compare.dimension === "board") {
    return `${BOARD_PRESETS[other.board].shortName} · ${formatFeetInches(other.lengthIn)}`;
  }
  if (compare.dimension === "timber") {
    return TIMBER_PRESETS[other.timber].shortName;
  }
  return FIN_SETUPS[other.fins].name;
}

export function parseConfigSearchParams(searchParams: URLSearchParams): {
  config: BoardConfig;
  view: CameraPreset;
  compare: CompareState;
} {
  const boardResult = z.enum(BOARD_IDS).safeParse(searchParams.get("board"));
  const board: BoardId = boardResult.success ? boardResult.data : DEFAULT_CONFIG.board;

  const rawLength = Number(searchParams.get("length"));
  const lengthIn = Number.isFinite(rawLength)
    ? getClosestLength(board, rawLength)
    : getDefaultLength(board);

  const timberResult = z.enum(TIMBER_IDS).safeParse(searchParams.get("timber"));
  const finsResult = z.enum(FIN_SETUP_IDS).safeParse(searchParams.get("fins"));
  const finToneResult = z.enum(FIN_TONE_IDS).safeParse(searchParams.get("finTone"));
  const rawFinColor = searchParams.get("finColor");
  const finColor = rawFinColor && HEX_COLOR.test(rawFinColor) ? rawFinColor.toLowerCase() : null;
  const surfaceResult = z.enum(SURFACE_FINISH_IDS).safeParse(searchParams.get("surface"));
  const viewResult = cameraSchema.safeParse(searchParams.get("view"));

  const config: BoardConfig = {
    board,
    lengthIn,
    timber: timberResult.success ? timberResult.data : DEFAULT_CONFIG.timber,
    fins: finsResult.success ? finsResult.data : BOARD_PRESETS[board].defaultFins,
    finTone: finToneResult.success ? finToneResult.data : DEFAULT_CONFIG.finTone,
    finColor,
    // A logo is too large for a link, so it lives only in the studio's own storage.
    finLogo: null,
    finMark: searchParams.get("finMark") === "1",
    surface: surfaceResult.success ? surfaceResult.data : DEFAULT_CONFIG.surface,
  };

  let compare: CompareState = { ...DEFAULT_COMPARE, enabled: false };
  const rawCompare = searchParams.get("compare");
  if (rawCompare && rawCompare !== "off") {
    const [dimension, variant] = rawCompare.split(":");
    const dimResult = compareDimensionSchema.safeParse(dimension);
    if (dimResult.success) {
      const base = { ...DEFAULT_COMPARE, enabled: true, dimension: dimResult.data, variant };
      compare = normalizeCompare(base, config);
    }
  }

  return {
    config,
    view: settledView(viewResult.success ? viewResult.data : DEFAULT_VIEW),
    compare,
  };
}

export function serializeConfig(
  config: BoardConfig,
  view: CameraPreset,
  compare: CompareState,
): string {
  const params = new URLSearchParams();
  params.set("board", config.board);
  params.set("length", String(config.lengthIn));
  params.set("timber", config.timber);
  params.set("fins", config.fins);
  params.set("finTone", config.finTone);
  if (config.finColor) params.set("finColor", config.finColor);
  if (config.finMark) params.set("finMark", "1");
  params.set("surface", config.surface);
  params.set("view", settledView(view));
  if (compare.enabled) {
    params.set("compare", `${compare.dimension}:${compare.variant}`);
  }
  return params.toString();
}

export function formatConfiguration(config: BoardConfig, view?: CameraPreset) {
  const preset = BOARD_PRESETS[config.board];
  const timber = TIMBER_PRESETS[config.timber];
  const fins = FIN_SETUPS[config.fins];
  const surface = SURFACE_FINISHES[config.surface];
  const scale = config.lengthIn / preset.baseLengthIn;
  const width = (preset.baseWidthIn * scale).toFixed(1);
  const thickness = (preset.baseThicknessIn * scale).toFixed(1);
  const lines = [
    "Tree to Sea — Concept Studio",
    "",
    `Board: ${preset.name} (concept)`,
    `Length: ${formatFeetInches(config.lengthIn)}  ·  ${width}" wide  ·  ${thickness}" thick`,
    `Timber: ${timber.name}`,
    `Fin setup: ${fins.name}`,
    `Fin colour: ${
      config.finColor ? `Custom ${config.finColor.toUpperCase()}` : FIN_TONES[config.finTone].name
    }${config.finMark ? " · stamped mark" : ""}`,
    `Surface: ${surface.name}`,
  ];
  if (view) {
    const settled = settledView(view);
    lines.push(`View: ${settled.charAt(0).toUpperCase()}${settled.slice(1)}`);
  }
  lines.push(
    "",
    "Independent concept demonstration by ANEN Builds.",
    "Illustrative shapes, finishes and configurations only. Not an official Tree to Sea product.",
    "No pricing or availability is represented.",
  );
  return lines.join("\n");
}

export function formatShortSummary(config: BoardConfig) {
  const preset = BOARD_PRESETS[config.board];
  return `${preset.shortName} · ${formatFeetInches(config.lengthIn)} · ${TIMBER_PRESETS[config.timber].shortName} · ${FIN_SETUPS[config.fins].name}`;
}
