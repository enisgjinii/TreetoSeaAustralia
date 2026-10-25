import * as THREE from "three";
import type { BoardId, ProceduralBoardSpec } from "@/features/surfboard/types";
import { BOARD_PRESETS } from "@/features/surfboard/presets/boards";
import { clamp } from "@/lib/utils";
import { pchip, smoothstep } from "./profile";

export interface BoardGeometryResult {
  geometry: THREE.BufferGeometry;
  baseLength: number;
  baseWidth: number;
  baseThickness: number;
  centerZ: number;
}

const cache = new Map<BoardId, BoardGeometryResult>();

function rockerAt(spec: ProceduralBoardSpec, t: number) {
  const tail = spec.tailRocker * (1 - smoothstep(0, 0.32, t));
  const nose = spec.noseRocker * smoothstep(0.55, 1, t) ** 1.35;
  return tail + nose;
}

function widthAt(spec: ProceduralBoardSpec, t: number) {
  return clamp(pchip(spec.widthProfile, t), 0, 1);
}

function thicknessAt(spec: ProceduralBoardSpec, t: number) {
  return clamp(pchip(spec.thicknessProfile, t), 0, 1);
}

export function buildProceduralBoard(spec: ProceduralBoardSpec): BoardGeometryResult {
  const { baseLengthM: L, baseWidthM: W, baseThicknessM: T } = spec;
  const stations = spec.stations;
  const segments = spec.railSegments;
  const epsilon = 0.0025;
  const rings: Array<{
    t: number;
    y: number;
    width: number;
    hTop: number;
    hBottom: number;
    rocker: number;
  }> = [];

  for (let i = 0; i < stations; i += 1) {
    const raw = i / (stations - 1);
    const t = epsilon + raw * (1 - 2 * epsilon);
    const width = widthAt(spec, t) * (W / 2);
    const thickness = thicknessAt(spec, t);
    const h = (T / 2) * 0.94 * Math.max(thickness, 0.02);
    rings.push({
      t,
      y: -L / 2 + t * L,
      width,
      hTop: h,
      hBottom: h,
      rocker: rockerAt(spec, t),
    });
  }

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const pushVertex = (
    x: number,
    y: number,
    z: number,
    u: number,
    v: number,
    rail: number,
  ) => {
    positions.push(x, y, z);
    uvs.push(u, v);
    colors.push(1 - 0.26 * rail, 1 - 0.3 * rail, 1 - 0.36 * rail);
  };

  for (const ring of rings) {
    for (let j = 0; j < segments; j += 1) {
      const theta = (j / segments) * Math.PI * 2;
      const sin = Math.sin(theta);
      const cos = Math.cos(theta);
      const xFactor = Math.sign(cos) * Math.abs(cos) ** (2 / spec.railExponent);
      const x = ring.width * xFactor;
      const isTop = sin >= 0;
      const zBase = isTop
        ? ring.hTop * Math.abs(sin) ** (2 / spec.topExponent)
        : -ring.hBottom * Math.abs(sin) ** (2 / spec.bottomExponent);
      const radial = ring.width > 0 ? Math.abs(x) / ring.width : 1;
      const centerFactor = Math.max(0, 1 - radial * radial);
      const crown = isTop ? spec.deckCrown * centerFactor : 0;
      const concave = !isTop ? spec.bottomConcave * centerFactor : 0;
      const tailFactor = smoothstep(0.34, 0.02, ring.t);
      const v = !isTop ? -spec.vDepth * tailFactor * centerFactor : 0;
      const z = ring.rocker + zBase + crown + concave + v;
      const rail = smoothstep(0.62, 1, 1 - Math.min(1, Math.abs(sin) / 0.9));
      pushVertex(x, ring.y, z, 0.5 + x / (2 * (W / 2)), ring.t, rail);
    }
  }

  for (let i = 0; i < rings.length - 1; i += 1) {
    for (let j = 0; j < segments; j += 1) {
      const jn = (j + 1) % segments;
      const a = i * segments + j;
      const b = (i + 1) * segments + j;
      const c = i * segments + jn;
      const d = (i + 1) * segments + jn;
      indices.push(a, b, c, b, d, c);
    }
  }

  // Tail tip
  const tailY = -L / 2;
  const tailZ = rockerAt(spec, 0);
  const tailIndex = positions.length / 3;
  pushVertex(0, tailY, tailZ, 0.5, 0, 0);
  for (let j = 0; j < segments; j += 1) {
    const jn = (j + 1) % segments;
    indices.push(tailIndex, j, jn);
  }

  // Nose tip
  const noseY = L / 2;
  const noseZ = rockerAt(spec, 1);
  const noseIndex = positions.length / 3;
  pushVertex(0, noseY, noseZ, 0.5, 1, 0);
  const lastRingStart = (rings.length - 1) * segments;
  for (let j = 0; j < segments; j += 1) {
    const jn = (j + 1) % segments;
    indices.push(noseIndex, lastRingStart + jn, lastRingStart + j);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();

  const bbox = geometry.boundingBox!;
  const centerZ = -(bbox.min.z + bbox.max.z) / 2;
  geometry.translate(0, 0, centerZ);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return {
    geometry,
    baseLength: L,
    baseWidth: W,
    baseThickness: T,
    centerZ,
  };
}

export function getProceduralBoard(board: BoardId): BoardGeometryResult {
  const cached = cache.get(board);
  if (cached) return cached;
  const preset = BOARD_PRESETS[board];
  if (!preset.geometry) throw new Error(`No procedural geometry for ${board}`);
  const result = buildProceduralBoard(preset.geometry);
  cache.set(board, result);
  return result;
}

export function sampleProceduralBottom(
  board: BoardId,
  x: number,
  y: number,
): number {
  const preset = BOARD_PRESETS[board];
  const spec = preset.geometry;
  if (!spec) return -0.03;
  const result = getProceduralBoard(board);
  const L = spec.baseLengthM;
  const t = clamp((y + L / 2) / L, 0, 1);
  const width = widthAt(spec, t) * (spec.baseWidthM / 2);
  const h = (spec.baseThicknessM / 2) * 0.94 * Math.max(thicknessAt(spec, t), 0.02);
  const radial = width > 0 ? clamp(Math.abs(x) / width, 0, 1) : 1;
  const centerFactor = Math.max(0, 1 - radial * radial);
  const tailFactor = smoothstep(0.34, 0.02, t);
  const z =
    rockerAt(spec, t) -
    h +
    spec.bottomConcave * centerFactor -
    spec.vDepth * tailFactor * centerFactor;
  return z + result.centerZ;
}

export function disposeProceduralCache() {
  cache.forEach((entry) => entry.geometry.dispose());
  cache.clear();
}
