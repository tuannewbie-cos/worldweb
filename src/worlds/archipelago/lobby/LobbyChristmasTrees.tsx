import { useMemo } from 'react';
import * as THREE from 'three';
import { InstancedPropGroup, type InstanceTransform } from '../themes/InstancedGroups';

interface LobbyChristmasTreesProps {
  lampStrength: number;
}

const ORNAMENT_COLORS = ['#FF5A5F', '#FFD166', '#67E8F9', '#FF8C42'];

const ORNAMENT_OFFSETS: Array<[number, number, number]> = [
  [1.15, 1.4, 0.25],
  [-1.02, 1.44, 0.58],
  [0.16, 1.42, -1.18],
  [-0.42, 1.4, -1.04],
  [0.82, 2.35, -0.6],
  [-0.92, 2.3, -0.14],
  [0.34, 2.38, 0.88],
  [-0.54, 3.25, 0.45],
  [0.58, 3.28, -0.28],
  [0.04, 3.26, -0.64],
  [0.3, 4.1, 0.24],
  [-0.28, 4.12, -0.24],
];

function DecoratedChristmasTree({
  position,
  scale,
  lampStrength,
}: {
  position: [number, number, number];
  scale: number;
  lampStrength: number;
}) {
  const bulbGlow = 0.6 + lampStrength * 2.5;
  const starGlow = 0.75 + lampStrength * 3.0;

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.34, 1.0, 6]} />
        <meshStandardMaterial color="#62412C" roughness={0.9} flatShading />
      </mesh>
      {[
        { y: 1.55, r: 1.55, h: 1.75, col: '#2A634A' },
        { y: 2.55, r: 1.25, h: 1.55, col: '#317256' },
        { y: 3.45, r: 0.92, h: 1.32, col: '#398162' },
        { y: 4.25, r: 0.62, h: 1.08, col: '#42906D' },
      ].map((tier, idx) => (
        <group key={idx} position={[0, tier.y, 0]}>
          <mesh castShadow receiveShadow>
            <coneGeometry args={[tier.r, tier.h, 7]} />
            <meshStandardMaterial color={tier.col} roughness={0.85} flatShading />
          </mesh>
          <mesh position={[0, 0.14, 0]} receiveShadow>
            <coneGeometry args={[tier.r * 0.9, tier.h * 0.82, 7]} />
            <meshStandardMaterial color="#F4F8FC" roughness={0.8} flatShading />
          </mesh>
        </group>
      ))}
      {ORNAMENT_OFFSETS.map(([ox, oy, oz], idx) => {
        const col = ORNAMENT_COLORS[idx % ORNAMENT_COLORS.length];
        return (
          <mesh key={idx} position={[ox, oy, oz]}>
            <octahedronGeometry args={[0.13, 0]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={bulbGlow}
              roughness={0.3}
              flatShading
            />
          </mesh>
        );
      })}
      <mesh position={[0, 5.05, 0]} rotation={[0, Math.PI / 4, 0]}>
        <octahedronGeometry args={[0.36, 0]} />
        <meshStandardMaterial
          color="#FFE680"
          emissive="#FFBE3B"
          emissiveIntensity={starGlow}
          roughness={0.28}
          flatShading
        />
      </mesh>
    </group>
  );
}

// Positioned cleanly around the perimeter of the 2x Plaza (r = 22..26.5) avoiding the 4 diagonal bridges & buildings
const FOREST_PINES: Array<[number, number, number, number]> = [
  [-24.2, 2.2, -3.5, 1.45],
  [-25.0, 2.2, 1.8, 1.3],
  [-24.0, 2.2, -9.8, 1.5],
  [24.2, 2.2, -3.5, 1.4],
  [25.0, 2.2, 1.8, 1.35],
  [24.0, 2.2, -9.8, 1.45],
  [-8.2, 2.2, -24.5, 1.55],
  [-3.8, 2.2, -25.4, 1.35],
  [4.2, 2.2, -25.4, 1.4],
  [8.4, 2.2, -24.5, 1.5],
  [-8.8, 2.2, 23.8, 1.35],
  [8.8, 2.2, 23.8, 1.38],
  [-12.5, 2.2, 21.8, 1.2],
  [12.5, 2.2, 21.8, 1.22],
  [-22.5, 2.2, 14.5, 1.25],
  [22.5, 2.2, 14.5, 1.25],
  [-15.2, 2.2, -2.2, 1.15],
  [15.2, 2.2, -2.2, 1.18],
  [-21.2, 2.2, -14.8, 1.35],
  [21.2, 2.2, -14.8, 1.32],
];

const STREET_LAMPS: Array<[number, number, number]> = [
  [-5.2, 2.2, 10.2],
  [5.2, 2.2, 10.2],
  [-7.5, 2.2, 18.8],
  [7.5, 2.2, 18.8],
  [-11.4, 2.2, 6.2],
  [11.4, 2.2, 6.2],
  [-14.2, 2.2, -1.8],
  [14.2, 2.2, -1.8],
  [-18.2, 2.2, 18.2],
  [18.2, 2.2, 18.2],
  [-18.2, 2.2, -18.2],
  [18.2, 2.2, -18.2],
  [0, 2.2, 25.0],
  [0, 2.2, -25.0],
];

export function LobbyChristmasTrees({ lampStrength }: LobbyChristmasTreesProps) {
  const trunkGeo = useMemo(() => new THREE.CylinderGeometry(0.22, 0.34, 1.4, 5), []);
  const boughGeo = useMemo(() => new THREE.ConeGeometry(1.6, 3.3, 6), []);
  const snowCapGeo = useMemo(() => new THREE.ConeGeometry(1.4, 2.6, 6), []);
  const lampPostGeo = useMemo(() => new THREE.CylinderGeometry(0.1, 0.14, 3.0, 5), []);
  const lampOrbGeo = useMemo(() => new THREE.OctahedronGeometry(0.32, 0), []);

  const trunkItems = useMemo<InstanceTransform[]>(
    () => FOREST_PINES.map(([x, y, z, s]) => ({ position: [x, y + 0.7 * s, z], scale: s })),
    [],
  );
  const boughItems = useMemo<InstanceTransform[]>(
    () => FOREST_PINES.map(([x, y, z, s]) => ({ position: [x, y + 2.65 * s, z], scale: s })),
    [],
  );
  const snowItems = useMemo<InstanceTransform[]>(
    () => FOREST_PINES.map(([x, y, z, s]) => ({ position: [x, y + 3.12 * s, z], scale: s })),
    [],
  );
  const postItems = useMemo<InstanceTransform[]>(
    () => STREET_LAMPS.map(([x, y, z]) => ({ position: [x, y + 1.5, z] })),
    [],
  );
  const orbItems = useMemo<InstanceTransform[]>(
    () => STREET_LAMPS.map(([x, y, z]) => ({ position: [x, y + 3.18, z] })),
    [],
  );

  return (
    <group>
      {/* 2 Grand Festive Christmas Trees flanking the Citadel Avenue */}
      <DecoratedChristmasTree position={[-9.2, 2.2, 5.4]} scale={1.55} lampStrength={lampStrength} />
      <DecoratedChristmasTree position={[9.2, 2.2, 5.4]} scale={1.55} lampStrength={lampStrength} />

      {/* Instanced Dense Snowy Pine Forest (3 draw calls total) */}
      <InstancedPropGroup geometry={trunkGeo} items={trunkItems} color="#63422D" />
      <InstancedPropGroup geometry={boughGeo} items={boughItems} color="#347255" />
      <InstancedPropGroup geometry={snowCapGeo} items={snowItems} color="#F4F8FC" />

      {/* Instanced Classical Plaza Streetlamps (2 draw calls total) */}
      <InstancedPropGroup geometry={lampPostGeo} items={postItems} color="#4A3A2E" />
      <InstancedPropGroup
        geometry={lampOrbGeo}
        items={orbItems}
        color="#FFF2CC"
        emissive="#FFB24C"
        emissiveIntensity={0.45 + lampStrength * 2.35}
        castShadow={false}
      />
    </group>
  );
}
