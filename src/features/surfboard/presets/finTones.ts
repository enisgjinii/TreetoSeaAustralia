import type { FinToneId } from "@/features/surfboard/types";

export interface FinTonePreset {
  id: FinToneId;
  name: string;
  description: string;
  /** `null` follows the board's own timber. */
  color: string | null;
  /** CSS used for the picker dot. */
  swatch: string;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  /** Ink the stamped mark is printed in, so it reads on the fin. */
  ink: "ink" | "bone";
}

export const FIN_TONES: Record<FinToneId, FinTonePreset> = {
  timber: {
    id: "timber",
    name: "Timber",
    description: "Fins cut from the same stock as the board.",
    color: null,
    swatch: "linear-gradient(135deg, #c99a68 0%, #a9754a 46%, #7d5331 62%, #b98a5d 100%)",
    roughness: 0.26,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
    ink: "ink",
  },
  ink: {
    id: "ink",
    name: "Ink",
    description: "Deep charcoal, glossy and graphic.",
    color: "#191b1d",
    swatch: "linear-gradient(135deg, #33383b 0%, #191b1d 60%, #0d0f10 100%)",
    roughness: 0.28,
    clearcoat: 0.92,
    clearcoatRoughness: 0.09,
    ink: "bone",
  },
  bone: {
    id: "bone",
    name: "Bone",
    description: "Pale linen, hand-sanded and matte.",
    color: "#e6dfd1",
    swatch: "linear-gradient(135deg, #f6f1e6 0%, #e6dfd1 58%, #cec6b6 100%)",
    roughness: 0.4,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
    ink: "ink",
  },
  ocean: {
    id: "ocean",
    name: "Ocean",
    description: "A cool sea green with a wet gloss.",
    color: "#1e525a",
    swatch: "linear-gradient(135deg, #2f6d76 0%, #1e525a 58%, #123840 100%)",
    roughness: 0.26,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
    ink: "bone",
  },
};

export const FIN_TONE_LIST = [FIN_TONES.timber, FIN_TONES.ink, FIN_TONES.bone, FIN_TONES.ocean];
