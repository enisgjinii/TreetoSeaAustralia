import { clamp } from "@/lib/utils";

export type ProfilePoint = [number, number];

/** Monotone cubic (PCHIP) interpolation — smooth without overshoot. */
export function pchip(points: ProfilePoint[], t: number): number {
  if (points.length === 0) return 0;
  if (points.length === 1) return points[0][1];
  const x = clamp(t, points[0][0], points[points.length - 1][0]);

  let i = 0;
  while (i < points.length - 2 && x > points[i + 1][0]) i += 1;

  const [x0, y0] = points[i];
  const [x1, y1] = points[i + 1];
  const h = x1 - x0;
  if (h <= 0) return y1;
  const s = clamp((x - x0) / h, 0, 1);

  const slopes: number[] = new Array(points.length).fill(0);
  const deltas: number[] = [];
  const hs: number[] = [];
  for (let k = 0; k < points.length - 1; k += 1) {
    hs[k] = points[k + 1][0] - points[k][0];
    deltas[k] = (points[k + 1][1] - points[k][1]) / hs[k];
  }

  for (let k = 1; k < points.length - 1; k += 1) {
    const d0 = deltas[k - 1];
    const d1 = deltas[k];
    if (d0 * d1 <= 0) {
      slopes[k] = 0;
    } else {
      const w1 = 2 * hs[k] + hs[k - 1];
      const w2 = hs[k] + 2 * hs[k - 1];
      slopes[k] = (w1 + w2) / (w1 / d0 + w2 / d1);
    }
  }

  const endSlope = (d0: number, d1: number, h0: number, h1: number) => {
    let slope = ((2 * h0 + h1) * d0 - h0 * d1) / (h0 + h1);
    if (slope * d0 <= 0) slope = 0;
    else if (d0 * d1 < 0 && Math.abs(slope) > Math.abs(3 * d0)) slope = 3 * d0;
    return slope;
  };

  if (points.length === 2) {
    slopes[0] = deltas[0];
    slopes[1] = deltas[0];
  } else {
    slopes[0] = endSlope(deltas[0], deltas[1], hs[0], hs[1]);
    const last = points.length - 1;
    slopes[last] = endSlope(
      deltas[last - 1],
      deltas[last - 2],
      hs[last - 1],
      hs[last - 2],
    );
  }

  const h00 = 2 * s ** 3 - 3 * s ** 2 + 1;
  const h10 = s ** 3 - 2 * s ** 2 + s;
  const h01 = -2 * s ** 3 + 3 * s ** 2;
  const h11 = s ** 3 - s ** 2;

  return h00 * y0 + h10 * h * slopes[i] + h01 * y1 + h11 * h * slopes[i + 1];
}

export function smoothstep(edge0: number, edge1: number, x: number) {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
