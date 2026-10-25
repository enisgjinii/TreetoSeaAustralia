import * as THREE from "three";

let finGeometry: THREE.BufferGeometry | null = null;

/**
 * A raked, single-tab fin built once and reused for every setup.
 * Local axes after construction: chord runs along +Y (toward the nose),
 * height runs down -Z (away from the board's bottom), thickness along X.
 */
export function getFinGeometry() {
  if (finGeometry) return finGeometry;

  const shape = new THREE.Shape();
  shape.moveTo(0.66, 0);
  shape.bezierCurveTo(0.62, 0.32, 0.48, 0.76, 0.26, 0.96);
  shape.bezierCurveTo(0.18, 1.02, 0.1, 0.99, 0.07, 0.9);
  shape.bezierCurveTo(0.02, 0.7, 0.01, 0.34, 0, 0.02);
  shape.quadraticCurveTo(0.32, -0.035, 0.66, 0);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.052,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 3,
    curveSegments: 24,
  });

  geometry.translate(0, 0, -0.026);
  geometry.rotateX(-Math.PI / 2);
  geometry.rotateZ(Math.PI / 2);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  finGeometry = geometry;
  return geometry;
}
