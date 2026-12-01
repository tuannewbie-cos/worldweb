import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createOrganicCylinder(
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
        Math.sin(y * 1.4 + angle * 2) * 0.15;
      const scale = 1 + noise * wobble;
      pos.setX(i, x * scale);
      pos.setZ(i, z * scale);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

interface SatelliteProps {
  position: [number, number, number];
  scale: number;
  phase: number;
  hasPine?: boolean;
  hasBlossom?: boolean;
}

function SatelliteIsland({ position, scale, phase, hasPine, hasBlossom }: SatelliteProps) {
  const ref = useRef<THREE.Group>(null);
  const rockGeo = useMemo(() => createOrganicCylinder(1.2, 0.16, 1.9, 7, 2, phase * 4, 0.16), [phase]);
  const capGeo = useMemo(() => createOrganicCylinder(1.26, 1.18, 0.34, 7, 1, phase * 4, 0.16), [phase]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y = position[1] + Math.sin(t * 0.7 + phase) * 0.22;
    ref.current.rotation.y = Math.sin(t * 0.15 + phase) * 0.08;
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh geometry={capGeo} position={[0, 0.2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#8FB772" roughness={0.88} flatShading />
      </mesh>
      <mesh geometry={rockGeo} position={[0, -0.82, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#8E725B" roughness={0.92} flatShading />
      </mesh>
      {hasPine && (
        <group position={[0.1, 0.35, 0.05]}>
          <mesh castShadow position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.07, 0.1, 0.5, 5]} />
            <meshStandardMaterial color="#6D4E39" roughness={0.9} flatShading />
          </mesh>
          <mesh castShadow position={[0, 0.72, 0]}>
            <coneGeometry args={[0.56, 0.95, 6]} />
            <meshStandardMaterial color="#4D7E5C" roughness={0.85} flatShading />
          </mesh>
          <mesh castShadow position={[0, 1.18, 0]}>
            <coneGeometry args={[0.4, 0.78, 6]} />
            <meshStandardMaterial color="#5D906B" roughness={0.85} flatShading />
          </mesh>
        </group>
      )}
      {hasBlossom && (
        <group position={[-0.1, 0.36, -0.05]}>
          <mesh castShadow position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.06, 0.09, 0.46, 5]} />
            <meshStandardMaterial color="#75533E" roughness={0.9} flatShading />
          </mesh>
          <mesh castShadow position={[0, 0.65, 0]}>
            <icosahedronGeometry args={[0.5, 0]} />
            <meshStandardMaterial color="#F3B7C4" roughness={0.82} flatShading />
          </mesh>
          <mesh castShadow position={[0.3, 0.52, 0.18]}>
            <icosahedronGeometry args={[0.3, 0]} />
            <meshStandardMaterial color="#F7CCD6" roughness={0.82} flatShading />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function IslandBase() {
  const grassMainGeo = useMemo(() => createOrganicCylinder(6.75, 6.45, 0.52, 11, 1, 1.2, 0.08), []);
  const earthBandGeo = useMemo(() => createOrganicCylinder(6.38, 5.1, 1.1, 11, 2, 1.2, 0.09), []);
  const rockCoreGeo = useMemo(() => createOrganicCylinder(5.05, 0.45, 3.6, 10, 3, 2.4, 0.14), []);
  const terraceGeo = useMemo(() => createOrganicCylinder(3.1, 3.35, 0.44, 9, 1, 3.8, 0.09), []);
  const knollGeo = useMemo(() => createOrganicCylinder(2.15, 2.4, 0.34, 8, 1, 5.1, 0.1), []);

  return (
    <group>
      {/* Main layered grass surface (top at y ~ 0.72) */}
      <mesh geometry={grassMainGeo} position={[0, 0.46, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#93BA74" roughness={0.88} flatShading />
      </mesh>

      {/* Secondary grass lip accent */}
      <mesh position={[0.35, 0.73, 1.1]} receiveShadow rotation={[0, 0.4, 0]}>
        <cylinderGeometry args={[4.4, 4.7, 0.06, 10]} />
        <meshStandardMaterial color="#9FC57F" roughness={0.9} flatShading />
      </mesh>

      {/* Back-left terrace for Teahouse (top at y ~ 0.96) */}
      <mesh geometry={terraceGeo} position={[-2.3, 0.74, -1.75]} castShadow receiveShadow>
        <meshStandardMaterial color="#A3C882" roughness={0.88} flatShading />
      </mesh>

      {/* Back-right gentle knoll for Pine grove */}
      <mesh geometry={knollGeo} position={[2.8, 0.7, -3.4]} castShadow receiveShadow>
        <meshStandardMaterial color="#87AF69" roughness={0.9} flatShading />
      </mesh>

      {/* Warm soil rim under grass */}
      <mesh geometry={earthBandGeo} position={[0, -0.32, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#B28A68" roughness={0.92} flatShading />
      </mesh>

      {/* Tapered polygonal underside rock */}
      <mesh geometry={rockCoreGeo} position={[0, -2.52, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#856B56" roughness={0.95} flatShading />
      </mesh>

      {/* Sculpted rock crag buttresses underneath */}
      <mesh castShadow receiveShadow position={[-2.6, -1.9, 1.8]} rotation={[0.2, 0.5, 0.35]}>
        <coneGeometry args={[1.35, 2.6, 5]} />
        <meshStandardMaterial color="#78604E" roughness={0.95} flatShading />
      </mesh>
      <mesh castShadow receiveShadow position={[2.5, -2.05, 1.5]} rotation={[-0.18, 0.3, -0.32]}>
        <coneGeometry args={[1.25, 2.5, 5]} />
        <meshStandardMaterial color="#7B6351" roughness={0.95} flatShading />
      </mesh>
      <mesh castShadow receiveShadow position={[0.2, -2.4, -2.4]} rotation={[-0.35, 0.8, 0.1]}>
        <coneGeometry args={[1.55, 2.8, 6]} />
        <meshStandardMaterial color="#6F5948" roughness={0.95} flatShading />
      </mesh>

      {/* Stepping stones from teahouse terrace to bridge and Pet garden */}
      {[
        [-0.75, 0.77, 0.45, 0.32],
        [-0.3, 0.77, 1.15, 0.28],
        [1.45, 0.77, 1.85, 0.3],
        [2.05, 0.77, 1.25, 0.27],
        [2.45, 0.77, 0.55, 0.28],
      ].map(([x, y, z, r], idx) => (
        <mesh key={idx} position={[x, y, z]} receiveShadow>
          <cylinderGeometry args={[r, r * 1.08, 0.08, 6]} />
          <meshStandardMaterial color="#DFD4C0" roughness={0.9} flatShading />
        </mesh>
      ))}

      {/* Satellite floating mini-islands */}
      <SatelliteIsland position={[-9.4, -0.45, 3.6]} scale={0.95} phase={0.4} hasPine />
      <SatelliteIsland position={[9.5, 1.25, -4.4]} scale={0.85} phase={2.1} hasBlossom />
      <SatelliteIsland position={[-8.4, 2.15, -6.1]} scale={0.58} phase={4.0} />
    </group>
  );
}
