import * as THREE from "three";
import { clamp } from "@/lib/utils";

export interface FishGeometryResult {
  geometry: THREE.BufferGeometry;
  baseLength: number;
  baseWidth: number;
  baseThickness: number;
}

const raycastMeshes = new WeakMap<THREE.BufferGeometry, THREE.Mesh>();
const raycaster = new THREE.Raycaster();

function getRaycastMesh(geometry: THREE.BufferGeometry) {
  let mesh = raycastMeshes.get(geometry);
  if (!mesh) {
    mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    mesh.updateMatrixWorld(true);
    raycastMeshes.set(geometry, mesh);
  }
  return mesh;
}

export function prepareFishGeometry(source: THREE.BufferGeometry): FishGeometryResult {
  const geometry = source.clone();
  geometry.computeBoundingBox();
  const bbox = geometry.boundingBox!;
  const size = new THREE.Vector3();
  bbox.getSize(size);

  const uv = new Float32Array(geometry.getAttribute("position").count * 2);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const y = position.getY(i);
    uv[i * 2] = clamp((x - bbox.min.x) / size.x, 0, 1);
    uv[i * 2 + 1] = clamp((y - bbox.min.y) / size.y, 0, 1);
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));

  geometry.computeVertexNormals();
  const normals = geometry.getAttribute("normal");
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i += 1) {
    const nx = normals.getX(i);
    const ny = normals.getY(i);
    const nz = normals.getZ(i);
    const side = 1 - Math.abs(nz);
    const tipGuard = 1 - clamp(Math.abs(ny) * 1.8, 0, 1);
    const rail = clamp((side - 0.55) / 0.4, 0, 1) * tipGuard;
    colors[i * 3] = 1 - 0.28 * rail;
    colors[i * 3 + 1] = 1 - 0.32 * rail;
    colors[i * 3 + 2] = 1 - 0.38 * rail;
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  geometry.translate(
    -(bbox.min.x + bbox.max.x) / 2,
    -(bbox.min.y + bbox.max.y) / 2,
    -(bbox.min.z + bbox.max.z) / 2,
  );
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return {
    geometry,
    baseLength: size.y,
    baseWidth: size.x,
    baseThickness: size.z,
  };
}

export function sampleFishSurface(
  geometry: THREE.BufferGeometry,
  x: number,
  y: number,
  from: "deck" | "bottom",
): number | null {
  const mesh = getRaycastMesh(geometry);
  if (from === "bottom") {
    raycaster.set(new THREE.Vector3(x, y, -20), new THREE.Vector3(0, 0, 1));
  } else {
    raycaster.set(new THREE.Vector3(x, y, 20), new THREE.Vector3(0, 0, -1));
  }
  raycaster.far = 40;
  const hits = raycaster.intersectObject(mesh, false);
  if (!hits.length) return null;
  return hits[0].point.z;
}

export function disposeFishGeometry(result: FishGeometryResult | null) {
  result?.geometry.dispose();
}
