import * as THREE from "three";

const meshes = new WeakMap<THREE.BufferGeometry, THREE.Mesh>();
const raycaster = new THREE.Raycaster();
const origin = new THREE.Vector3();
const direction = new THREE.Vector3();

function getMesh(geometry: THREE.BufferGeometry) {
  let mesh = meshes.get(geometry);
  if (!mesh) {
    mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    mesh.updateMatrixWorld(true);
    meshes.set(geometry, mesh);
  }
  return mesh;
}

/** Sample the surface z at a local (x, y) point, seen from deck or bottom. */
export function sampleSurface(
  geometry: THREE.BufferGeometry,
  x: number,
  y: number,
  from: "deck" | "bottom" = "deck",
): number | null {
  const mesh = getMesh(geometry);
  if (from === "bottom") {
    origin.set(x, y, -20);
    direction.set(0, 0, 1);
  } else {
    origin.set(x, y, 20);
    direction.set(0, 0, -1);
  }
  raycaster.set(origin, direction);
  raycaster.far = 40;
  const hits = raycaster.intersectObject(mesh, false);
  return hits.length ? hits[0].point.z : null;
}

/** Sample the outline's positive half-width at a local y position. */
export function sampleOutlineHalfWidth(
  geometry: THREE.BufferGeometry,
  y: number,
): number | null {
  const mesh = getMesh(geometry);
  origin.set(20, y, 0);
  direction.set(-1, 0, 0);
  raycaster.set(origin, direction);
  raycaster.far = 40;
  const hits = raycaster.intersectObject(mesh, false);
  if (!hits.length) return null;
  return Math.max(0, hits[0].point.x);
}
