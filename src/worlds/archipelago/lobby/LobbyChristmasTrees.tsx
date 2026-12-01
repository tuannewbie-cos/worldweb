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

      {/* Festive Emissive Ornament Bulbs */}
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

      {/* Glowing Golden Star Topper */}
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

const FOREST_PINES: Array<[number, number, number, number]> = [
  [-11.2, 1.85, -1.5, 1.15],
  [-11.6, 1.85, -4.4, 0.95],
  [-10.4, 1.85, -7.2, 1.25],
  [-8.6, 1.85, -9.2, 1.05],
  [-3.2, 1.85, -11.4, 1.3],
  [-0.4, 1.85, -11.8, 1.1],
  [2.5, 1.85, -11.5, 1.2],
  [5.4, 1.85, -10.6, 1.0],
  [7.8, 1.85, -9.4, 1.18],
  [10.8, 1.85, -6.5, 1.1],
  [11.4, 1.85, -2.8, 1.25],
  [11.5, 1.85, 0.4, 0.95],
  [11.2, 1.85, 3.8, 1.05],
  [-11.2, 1.85, 3.6, 1.0],
  [-3.4, 1.85, 11.4, 0.88],
  [3.4, 1.85, 11.4, 0.9],
  [-7.2, 1.85, -1.6, 0.92],
  [7.2, 1.85, -1.8, 0.96],
  [4.8, 1.85, -9.2, 0.9],
  [-2.0, 1.85, -10.2, 0.95],
];

const STREET_LAMPS: Array<[number, number, number]> = [
  [-3.1, 1.85, 6.2],
  [3.1, 1.85, 6.2],
  [-4.2, 1.85, 10.6],
  [4.2, 1.85, 10.6],
  [-6.8, 1.85, 4.4],
  [6.8, 1.85, 4.4],
  [-7.6, 1.85, -0.4],
  [7.6, 1.85, -0.4],
  [-9.6, 1.85, 9.6],
  [9.6, 1.85, 9.6],
  [-9.6, 1.85, -9.6],
  [9.6, 1.85, -9.6],
];

export function LobbyChristmasTrees({ lampStrength }: LobbyChristmasTreesProps) {
  const trunkGeo = useMemo(() => new THREE.CylinderGeometry(0.18, 0.28, 1.2, 5), []);
  const boughGeo = useMemo(() => new THREE.ConeGeometry(1.35, 2.8, 6), []);
  const snowCapGeo = useMemo(() => new THREE.ConeGeometry(1.18, 2.2, 6), []);
  const lampPostGeo = useMemo(() => new THREE.CylinderGeometry(0.08, 0.11, 2.4, 5), []);
  const lampOrbGeo = useMemo(() => new THREE.OctahedronGeometry(0.24, 0), []);

  const trunkItems = useMemo<InstanceTransform[]>(
    () => FOREST_PINES.map(([x, y, z, s]) => ({ position: [x, y + 0.6 * s, z], scale: s })),
    [],
  );
  const boughItems = useMemo<InstanceTransform[]>(
    () => FOREST_PINES.map(([x, y, z, s]) => ({ position: [x, y + 2.25 * s, z], scale: s })),
    [],
  );
  const snowItems = useMemo<InstanceTransform[]>(
    () => FOREST_PINES.map(([x, y, z, s]) => ({ position: [x, y + 2.65 * s, z], scale: s })),
    [],
  );
  const postItems = useMemo<InstanceTransform[]>(
    () => STREET_LAMPS.map(([x, y, z]) => ({ position: [x, y + 1.2, z] })),
    [],
  );
  const orbItems = useMemo<InstanceTransform[]>(
    () => STREET_LAMPS.map(([x, y, z]) => ({ position: [x, y + 2.55, z] })),
    [],
  );

  return (
    <group>
      {/* 1 Giant Multi-Tiered Plaza Christmas Tree + 2 Flanking Castle Christmas Trees */}
      <DecoratedChristmasTree position={[0, 1.85, 11.8]} scale={1.45} lampStrength={lampStrength} />
      <DecoratedChristmasTree position={[-5.8, 1.85, 5.2]} scale={1.15} lampStrength={lampStrength} />
      <DecoratedChristmasTree position={[5.8, 1.85, 5.2]} scale={1.15} lampStrength={lampStrength} />

      {/* Instanced Dense Snowy Pine Forest (3 draw calls total) */}
      <InstancedPropGroup geometry={trunkGeo} items={trunkItems} color="#63422D" />
      <InstancedPropGroup geometry={boughGeo} items={boughItems} color="#347255" />
      <InstancedPropGroup geometry={snowCapGeo} items={snowItems} color="#F4F8FC" />

      {/* Instanced Classical Plaza Streetlamps (2 draw calls total, emissive glow) */}
      <InstancedPropGroup geometry={lampPostGeo} items={postItems} color="#4A3A2E" />
      <InstancedPropGroup
        geometry={lampOrbGeo}
        items={orbItems}
        color="#FFF2CC"
        emissive="#FFB24C"
        emissiveIntensity={0.4 + lampStrength * 2.3}
        castShadow={false}
      />
    </group>
  );
}
