import * as THREE from 'three';

export function createOrganicIslandCylinder(
  radiusTop: number,
  radiusBottom: number,
  height: number,
  radialSegments: number,
  heightSegments: number,
  seed: number,
  wobble: number,
): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(
    radiusTop,
    radiusBottom,
    height,
    radialSegments,
    heightSegments,
  );
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const dist = Math.hypot(x, z);
    if (dist > 0.01) {
      const angle = Math.atan2(z, x);
      const noise =
        Math.sin(angle * 3 + seed) * 0.55 +
        Math.cos(angle * 5 - seed * 1.3) * 0.3 +
        Math.sin(y * 1.2 + angle * 2) * 0.15;
      const scale = 1 + noise * wobble;
      pos.setX(i, x * scale);
      pos.setZ(i, z * scale);
    }
  }
  geo.computeVertexNormals();
  return geo;
}
