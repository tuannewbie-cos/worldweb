import * as THREE from 'three';

/**
 * Broad U-shaped rounded-bow battleship hull matching the Pick Me Up Tier 3 reference.
 * Local +Z is forward (bow), -Z is aft (stern).
 */
export function createTier3HullGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // Semicircular broad bow centered at (0, 2.35) with radius 2.85 (reaches y = +5.2)
  shape.absarc(0, 2.35, 2.85, 0, Math.PI, false);
  // Gently taper back along port flank to stern
  shape.lineTo(-2.55, -3.2);
  shape.quadraticCurveTo(-2.35, -4.35, -1.4, -4.55);
  shape.lineTo(1.4, -4.55);
  shape.quadraticCurveTo(2.35, -4.35, 2.55, -3.2);
  shape.lineTo(2.85, 2.35);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.55,
    bevelEnabled: true,
    bevelThickness: 0.34,
    bevelSize: 0.24,
    bevelSegments: 2,
    curveSegments: 18,
  });
  // Map shape +Y to +Z (forward bow) and extrusion depth to +Y
  geo.rotateX(-Math.PI / 2);
  geo.rotateY(Math.PI);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Curved deck plank slab snugly inset inside the Tier 3 rounded bow & main hull.
 */
export function createTier3DeckGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 2.35, 2.68, 0, Math.PI, false);
  shape.lineTo(-2.38, -3.15);
  shape.lineTo(2.38, -3.15);
  shape.lineTo(2.68, 2.35);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: false,
    curveSegments: 18,
  });
  geo.rotateX(-Math.PI / 2);
  geo.rotateY(Math.PI);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted spiral ram horn curving outward, back, down, and inward like the reference figurehead.
 */
export function createRamHornGeometry(side: -1 | 1): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector3(side * 0.28, 0.24, -0.05),
    new THREE.Vector3(side * 0.85, 0.56, -0.22),
    new THREE.Vector3(side * 1.48, 0.42, -0.68),
    new THREE.Vector3(side * 1.72, -0.18, -0.92),
    new THREE.Vector3(side * 1.45, -0.68, -0.66),
    new THREE.Vector3(side * 1.05, -0.58, -0.25),
    new THREE.Vector3(side * 1.18, -0.22, -0.42),
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  const segments = 22;
  const radialSegments = 6;
  const geo = new THREE.TubeGeometry(curve, segments, 0.24, radialSegments, false);

  // Taper radius smoothly from thick base to sharp spiral tip + add subtle horn ridges
  const pos = geo.attributes.position;
  const ringVerts = radialSegments + 1;
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const center = curve.getPointAt(t);
    const taper = (1 - t * 0.68) * (1 + Math.sin(t * Math.PI * 16) * 0.11);
    for (let j = 0; j < ringVerts; j += 1) {
      const idx = i * ringVerts + j;
      const vx = pos.getX(idx) - center.x;
      const vy = pos.getY(idx) - center.y;
      const vz = pos.getZ(idx) - center.z;
      pos.setXYZ(idx, center.x + vx * taper, center.y + vy * taper, center.z + vz * taper);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted rudder/stabilizer blade matching the curved silver-blue bow fins.
 */
export function createStabilizerFinGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.26);
  shape.lineTo(1.15, -0.58);
  shape.quadraticCurveTo(1.38, 0, 1.15, 0.58);
  shape.lineTo(0, 0.26);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0.05, 0);
  geo.computeVertexNormals();
  return geo;
}
