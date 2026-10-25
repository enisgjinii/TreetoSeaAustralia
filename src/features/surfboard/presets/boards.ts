import type { BoardDimensions, BoardId, BoardPreset } from "@/features/surfboard/types";
import { inchesToMeters } from "@/lib/utils";

export const BOARD_PRESETS: Record<BoardId, BoardPreset> = {
  fish: {
    id: "fish",
    index: 3,
    name: "Traditional Fish",
    shortName: "Fish",
    tagline: "Short, wide, alive underfoot.",
    description: "A compact, twin-fin silhouette with a swallow tail and a generous plan shape.",
    detail:
      "A concept study in glide and play. The outline is short and full, with a deep swallow tail and a low, flowing rocker.",
    kind: "reference",
    baseLengthIn: 78,
    lengthOptions: [74, 78, 82],
    defaultLengthIn: 78,
    baseWidthIn: 22.4,
    baseThicknessIn: 2.4,
    defaultFins: "twin",
    geometry: null,
    modelPath: "/models/fish-body.glb",
    silhouette: {
      nose: 0.06,
      tail: 0.94,
      widePoint: 0.38,
      tailType: "swallow",
      maxHalfWidth: 0.44,
    },
    hotspotNote: "Reference-informed concept form",
  },
  splinter: {
    id: "splinter",
    index: 1,
    name: "Splinter",
    shortName: "Splinter",
    tagline: "Elongated lines, refined rails.",
    description: "A longer, narrower outline with a rounded pin tail and a poised, forward stance.",
    detail:
      "A concept study in flow. The length is drawn out, the wide point sits forward, and the rails taper into a rounded pin.",
    kind: "procedural",
    baseLengthIn: 86,
    lengthOptions: [82, 86, 90],
    defaultLengthIn: 86,
    baseWidthIn: 20.3,
    baseThicknessIn: 2.5,
    defaultFins: "thruster",
    geometry: {
      baseLengthM: inchesToMeters(86),
      baseWidthM: inchesToMeters(20.3),
      baseThicknessM: inchesToMeters(2.5),
      widthProfile: [
        [0, 0],
        [0.015, 0.3],
        [0.05, 0.56],
        [0.12, 0.78],
        [0.22, 0.9],
        [0.35, 0.985],
        [0.45, 1],
        [0.55, 0.985],
        [0.68, 0.9],
        [0.8, 0.76],
        [0.9, 0.55],
        [0.96, 0.34],
        [0.99, 0.16],
        [1, 0],
      ],
      thicknessProfile: [
        [0, 0],
        [0.02, 0.35],
        [0.06, 0.58],
        [0.15, 0.8],
        [0.3, 0.95],
        [0.5, 1],
        [0.7, 0.9],
        [0.85, 0.68],
        [0.94, 0.4],
        [0.98, 0.18],
        [1, 0],
      ],
      noseRocker: 0.095,
      tailRocker: 0.035,
      deckCrown: 0.0035,
      bottomConcave: 0.002,
      vDepth: 0.003,
      topExponent: 2.5,
      bottomExponent: 2.7,
      railExponent: 2.25,
      stations: 150,
      railSegments: 44,
    },
    silhouette: {
      nose: 0.04,
      tail: 0.96,
      widePoint: 0.44,
      tailType: "round-pin",
      maxHalfWidth: 0.4,
    },
    hotspotNote: "Procedural concept form",
  },
  gun: {
    id: "gun",
    index: 2,
    name: "Indo Gun",
    shortName: "Gun",
    tagline: "Length, drive, quiet confidence.",
    description: "A long, narrow silhouette with a pointed nose and a drawn-out pin tail.",
    detail:
      "A concept study in glide and commitment. The outline is long and tapered, with a pointed nose and a narrow pin tail.",
    kind: "procedural",
    baseLengthIn: 102,
    lengthOptions: [96, 102, 108],
    defaultLengthIn: 102,
    baseWidthIn: 18.7,
    baseThicknessIn: 2.8,
    defaultFins: "thruster",
    geometry: {
      baseLengthM: inchesToMeters(102),
      baseWidthM: inchesToMeters(18.7),
      baseThicknessM: inchesToMeters(2.8),
      widthProfile: [
        [0, 0],
        [0.012, 0.26],
        [0.04, 0.48],
        [0.1, 0.68],
        [0.2, 0.82],
        [0.32, 0.92],
        [0.45, 0.98],
        [0.55, 1],
        [0.66, 0.98],
        [0.78, 0.86],
        [0.87, 0.68],
        [0.93, 0.47],
        [0.97, 0.27],
        [0.995, 0.1],
        [1, 0],
      ],
      thicknessProfile: [
        [0, 0],
        [0.02, 0.3],
        [0.06, 0.52],
        [0.14, 0.72],
        [0.28, 0.9],
        [0.48, 1],
        [0.68, 0.94],
        [0.82, 0.76],
        [0.92, 0.5],
        [0.98, 0.2],
        [1, 0],
      ],
      noseRocker: 0.13,
      tailRocker: 0.03,
      deckCrown: 0.004,
      bottomConcave: 0.0025,
      vDepth: 0.005,
      topExponent: 2.35,
      bottomExponent: 2.8,
      railExponent: 2.15,
      stations: 160,
      railSegments: 44,
    },
    silhouette: {
      nose: 0.02,
      tail: 0.98,
      widePoint: 0.5,
      tailType: "pin",
      maxHalfWidth: 0.37,
    },
    hotspotNote: "Procedural concept form",
  },
};

export const BOARD_LIST = [BOARD_PRESETS.splinter, BOARD_PRESETS.gun, BOARD_PRESETS.fish];

export function getBoardDimensions(board: BoardId, lengthIn: number): BoardDimensions {
  const preset = BOARD_PRESETS[board];
  const scale = lengthIn / preset.baseLengthIn;
  const widthIn = preset.baseWidthIn * scale;
  const thicknessIn = preset.baseThicknessIn * scale;
  return {
    lengthIn,
    widthIn,
    thicknessIn,
    lengthM: inchesToMeters(lengthIn),
    widthM: inchesToMeters(widthIn),
    thicknessM: inchesToMeters(thicknessIn),
    scale,
  };
}

export function getDefaultLength(board: BoardId) {
  return BOARD_PRESETS[board].defaultLengthIn;
}

export function getClosestLength(board: BoardId, lengthIn: number) {
  const options = BOARD_PRESETS[board].lengthOptions;
  return options.reduce((best, option) =>
    Math.abs(option - lengthIn) < Math.abs(best - lengthIn) ? option : best,
  );
}
