export const BOARD_IDS = ["splinter", "gun", "fish"] as const;
export type BoardId = (typeof BOARD_IDS)[number];

export const TIMBER_IDS = ["natural", "cedar", "walnut"] as const;
export type TimberId = (typeof TIMBER_IDS)[number];

export const FIN_SETUP_IDS = ["twin", "thruster", "quad"] as const;
export type FinSetupId = (typeof FIN_SETUP_IDS)[number];

export const FIN_TONE_IDS = ["timber", "ink"] as const;
export type FinToneId = (typeof FIN_TONE_IDS)[number];

export const SURFACE_FINISH_IDS = ["oil", "satin", "gloss"] as const;
export type SurfaceFinishId = (typeof SURFACE_FINISH_IDS)[number];

export const CAMERA_PRESET_IDS = [
  "hero",
  "deck",
  "profile",
  "bottom",
  "hand",
  "detail",
  "fins",
] as const;
export type CameraPreset = (typeof CAMERA_PRESET_IDS)[number];

export const HOTSPOT_IDS = ["timber", "rail", "fins", "profile", "finish"] as const;
export type HotspotId = (typeof HOTSPOT_IDS)[number];

export const COMPARE_DIMENSIONS = ["board", "timber", "fins"] as const;
export type CompareDimension = (typeof COMPARE_DIMENSIONS)[number];

export interface BoardConfig {
  board: BoardId;
  lengthIn: number;
  timber: TimberId;
  fins: FinSetupId;
  finTone: FinToneId;
  /** A colour picked by hand; when set it overrides the preset tone. */
  finColor: string | null;
  /** An uploaded logo stamped on the fins in place of the default mark. */
  finLogo: string | null;
  finMark: boolean;
  surface: SurfaceFinishId;
}

export interface CompareState {
  enabled: boolean;
  dimension: CompareDimension;
  variant: string;
}

export interface BoardDimensions {
  lengthIn: number;
  widthIn: number;
  thicknessIn: number;
  lengthM: number;
  widthM: number;
  thicknessM: number;
  scale: number;
}

export interface BoardPreset {
  id: BoardId;
  index: number;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  detail: string;
  kind: "reference" | "procedural";
  baseLengthIn: number;
  lengthOptions: number[];
  defaultLengthIn: number;
  baseWidthIn: number;
  baseThicknessIn: number;
  defaultFins: FinSetupId;
  geometry: ProceduralBoardSpec | null;
  modelPath?: string;
  silhouette: {
    nose: number;
    tail: number;
    widePoint: number;
    tailType: "swallow" | "round-pin" | "pin";
    maxHalfWidth: number;
  };
  hotspotNote: string;
}

export interface ProceduralBoardSpec {
  baseLengthM: number;
  baseWidthM: number;
  baseThicknessM: number;
  widthProfile: Array<[number, number]>;
  thicknessProfile: Array<[number, number]>;
  noseRocker: number;
  tailRocker: number;
  deckCrown: number;
  bottomConcave: number;
  vDepth: number;
  topExponent: number;
  bottomExponent: number;
  railExponent: number;
  stations: number;
  railSegments: number;
  tailCap?: number;
  noseCap?: number;
}

export interface TimberPreset {
  id: TimberId;
  name: string;
  shortName: string;
  description: string;
  base: string;
  light: string;
  dark: string;
  deep: string;
  stringer: string;
  pinstripe: string;
  grainContrast: number;
  ringSpacing: number;
  warmth: number;
}

export interface SurfaceFinishPreset {
  id: SurfaceFinishId;
  name: string;
  description: string;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  envMapIntensity: number;
  bumpScale: number;
  specularIntensity: number;
}

export interface FinSetupPreset {
  id: FinSetupId;
  name: string;
  description: string;
  count: number;
  fins: FinPlacement[];
}

export interface FinPlacement {
  id: string;
  x: number;
  y: number;
  height: number;
  chord: number;
  cant: number;
  toe: number;
  depth: number;
}

export interface HotspotDefinition {
  id: HotspotId;
  index: string;
  title: string;
  shortTitle: string;
  description: string;
  note: string;
  side: "deck" | "bottom" | "rail" | "nose";
}

export interface HotspotPoint {
  id: HotspotId;
  position: [number, number, number];
  normal: [number, number, number];
}
