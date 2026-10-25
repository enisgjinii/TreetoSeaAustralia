import type {
  FinPlacement,
  FinSetupId,
  FinSetupPreset,
  BoardDimensions,
} from "@/features/surfboard/types";

const twin: FinPlacement[] = [
  {
    id: "twin-left",
    x: -0.46,
    y: -0.64,
    height: 0.056,
    chord: 0.055,
    cant: 6,
    toe: 3,
    depth: 0.004,
  },
  {
    id: "twin-right",
    x: 0.46,
    y: -0.64,
    height: 0.056,
    chord: 0.055,
    cant: 6,
    toe: 3,
    depth: 0.004,
  },
];

const thruster: FinPlacement[] = [
  {
    id: "thruster-left",
    x: -0.42,
    y: -0.66,
    height: 0.052,
    chord: 0.052,
    cant: 6,
    toe: 3,
    depth: 0.004,
  },
  {
    id: "thruster-right",
    x: 0.42,
    y: -0.66,
    height: 0.052,
    chord: 0.052,
    cant: 6,
    toe: 3,
    depth: 0.004,
  },
  {
    id: "thruster-center",
    x: 0,
    y: -0.8,
    height: 0.06,
    chord: 0.05,
    cant: 0,
    toe: 0,
    depth: 0.004,
  },
];

const quad: FinPlacement[] = [
  {
    id: "quad-front-left",
    x: -0.48,
    y: -0.56,
    height: 0.052,
    chord: 0.05,
    cant: 6,
    toe: 4,
    depth: 0.004,
  },
  {
    id: "quad-front-right",
    x: 0.48,
    y: -0.56,
    height: 0.052,
    chord: 0.05,
    cant: 6,
    toe: 4,
    depth: 0.004,
  },
  {
    id: "quad-rear-left",
    x: -0.36,
    y: -0.74,
    height: 0.048,
    chord: 0.047,
    cant: 4,
    toe: 2,
    depth: 0.004,
  },
  {
    id: "quad-rear-right",
    x: 0.36,
    y: -0.74,
    height: 0.048,
    chord: 0.047,
    cant: 4,
    toe: 2,
    depth: 0.004,
  },
];

export const FIN_SETUPS: Record<FinSetupId, FinSetupPreset> = {
  twin: {
    id: "twin",
    name: "Twin",
    description: "Two fins, a loose and playful feel.",
    count: 2,
    fins: twin,
  },
  thruster: {
    id: "thruster",
    name: "Thruster",
    description: "Three fins, a balanced and predictable feel.",
    count: 3,
    fins: thruster,
  },
  quad: {
    id: "quad",
    name: "Quad",
    description: "Four fins, drive with a free release.",
    count: 4,
    fins: quad,
  },
};

export const FIN_SETUP_LIST = [FIN_SETUPS.twin, FIN_SETUPS.thruster, FIN_SETUPS.quad];

export interface ResolvedFin {
  id: string;
  x: number;
  y: number;
  height: number;
  chord: number;
  cant: number;
  toe: number;
  depth: number;
}

export function resolveFins(setup: FinSetupId, dims: BoardDimensions): ResolvedFin[] {
  return FIN_SETUPS[setup].fins.map((fin) => ({
    id: fin.id,
    x: fin.x * (dims.widthM / 2),
    y: fin.y * (dims.lengthM / 2),
    height: fin.height * dims.lengthM,
    chord: fin.chord * dims.lengthM,
    cant: fin.cant,
    toe: fin.toe,
    depth: fin.depth,
  }));
}
