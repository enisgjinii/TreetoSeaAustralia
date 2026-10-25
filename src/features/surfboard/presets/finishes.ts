import type { SurfaceFinishId, SurfaceFinishPreset } from "@/features/surfboard/types";

export const SURFACE_FINISHES: Record<SurfaceFinishId, SurfaceFinishPreset> = {
  oil: {
    id: "oil",
    name: "Natural Oil",
    description: "A matte, tactile surface that lets the raw grain breathe.",
    roughness: 0.46,
    clearcoat: 0.08,
    clearcoatRoughness: 0.5,
    envMapIntensity: 0.7,
    bumpScale: 0.0028,
    specularIntensity: 0.35,
  },
  satin: {
    id: "satin",
    name: "Satin",
    description: "A soft, low-sheen finish with a refined hand-feel.",
    roughness: 0.28,
    clearcoat: 0.48,
    clearcoatRoughness: 0.22,
    envMapIntensity: 0.95,
    bumpScale: 0.0018,
    specularIntensity: 0.55,
  },
  gloss: {
    id: "gloss",
    name: "Gloss",
    description: "A mirror-calm surface that pulls light across the timber.",
    roughness: 0.11,
    clearcoat: 1,
    clearcoatRoughness: 0.035,
    envMapIntensity: 1.35,
    bumpScale: 0.0009,
    specularIntensity: 0.75,
  },
};

export const SURFACE_FINISH_LIST = [
  SURFACE_FINISHES.oil,
  SURFACE_FINISHES.satin,
  SURFACE_FINISHES.gloss,
];
