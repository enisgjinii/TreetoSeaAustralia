import type { TimberId, TimberPreset } from "@/features/surfboard/types";

export const TIMBER_PRESETS: Record<TimberId, TimberPreset> = {
  natural: {
    id: "natural",
    name: "Natural Timber",
    shortName: "Natural",
    description: "Warm honey oak with an open, softly figured grain.",
    base: "#a97a4a",
    light: "#d7b688",
    dark: "#684226",
    deep: "#3f2617",
    stringer: "#4a2d1b",
    pinstripe: "#ecd3ab",
    grainContrast: 0.88,
    ringSpacing: 1,
    warmth: 1,
  },
  cedar: {
    id: "cedar",
    name: "Cedar Accent",
    shortName: "Cedar",
    description: "Sun-warmed cedar with a richer red-brown heart.",
    base: "#9b5a38",
    light: "#cd8f62",
    dark: "#552d1a",
    deep: "#2f180f",
    stringer: "#3d1f13",
    pinstripe: "#eec49a",
    grainContrast: 0.94,
    ringSpacing: 1.25,
    warmth: 1.15,
  },
  walnut: {
    id: "walnut",
    name: "Rich Walnut",
    shortName: "Walnut",
    description: "Deep walnut with dark chocolate figure and a quiet sheen.",
    base: "#5f3f2b",
    light: "#936a49",
    dark: "#2f1d13",
    deep: "#170d08",
    stringer: "#1a0f09",
    pinstripe: "#c39d75",
    grainContrast: 1,
    ringSpacing: 1.6,
    warmth: 1.05,
  },
};

export const TIMBER_LIST = [TIMBER_PRESETS.natural, TIMBER_PRESETS.cedar, TIMBER_PRESETS.walnut];

export const TIMBER_SWATCH_GRADIENTS: Record<TimberId, string> = {
  natural:
    "linear-gradient(135deg, #e4c9a1 0%, #c7a272 35%, #b0895c 65%, #8a603d 100%)",
  cedar:
    "linear-gradient(135deg, #d99a6b 0%, #b8734e 35%, #a96c48 65%, #6b3a24 100%)",
  walnut:
    "linear-gradient(135deg, #a87a56 0%, #7d573e 35%, #745039 65%, #3d261a 100%)",
};
