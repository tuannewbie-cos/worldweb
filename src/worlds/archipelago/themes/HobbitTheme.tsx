import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';

interface HobbitThemeProps {
  lampStrength: number;
}

function LanternPost({
  position,
  lanternGlow,
}: {
  position: [number, number, number];
  lanternGlow: number;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[0.13, 0.84, 0.13]} />
        <meshStandardMaterial color="#8A5B36" roughness={0.86} flatShading />
      </mesh>
      <mesh position={[0, 0.96, 0]}>
        <boxGeometry args={[0.22, 0.28, 0.22]} />
        <meshStandardMaterial
          color="#FFF2CC"
          emissive="#FFB24C"
          emissiveIntensity={lanternGlow}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0, 1.15, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[0.24, 0.14, 4]} />
        <meshStandardMaterial color="#6E4427" roughness={0.86} flatShading />
      </mesh>
    </group>
  );
}

export function HobbitTheme({ lampStrength }: HobbitThemeProps) {
  const smokeGroupRef = useRef<THREE.Group>(null);
  const windowGlow = 0.25 + lampStrength * 2.15;
  const lanternGlow = 0.4 + lampStrength * 2.3;

  useFrame((state) => {
    if (!smokeGroupRef.current) return;
    const t = state.clock.elapsedTime;
    smokeGroupRef.current.children.forEach((child, idx) => {
      const cycle = ((t * 0.38 + idx * 0.25) % 1 + 1) % 1;
      child.position.set(
        Math.sin(t * 1.4 + idx) * 0.14 * cycle,
        cycle * 1.65,
        Math.cos(t * 1.1 + idx) * 0.1 * cycle,
      );
      const scale = (0.14 + cycle * 0.24) * (1 - cycle * 0.35);
      child.scale.setScalar(scale);
    });
  });

  return (
    <group>
      {/* Lush Green Grassy Hillside Mound enveloping the Hobbit Home (Ref Image 4) */}
      <group position={[0, 0.72, -1.25]}>
        <mesh position={[0, 0.85, -0.95]} scale={[1.34, 0.78, 0.9]} castShadow receiveShadow>
          <icosahedronGeometry args={[2.7, 1]} />
          <meshStandardMaterial color="#689849" roughness={0.88} flatShading />
        </mesh>
        <mesh position={[-2.15, 0.48, -0.15]} scale={[1.05, 0.65, 0.85]} castShadow receiveShadow>
          <icosahedronGeometry args={[1.55, 1]} />
          <meshStandardMaterial color="#73A353" roughness={0.88} flatShading />
        </mesh>
        <mesh position={[2.15, 0.48, -0.15]} scale={[1.05, 0.65, 0.85]} castShadow receiveShadow>
          <icosahedronGeometry args={[1.55, 1]} />
          <meshStandardMaterial color="#73A353" roughness={0.88} flatShading />
        </mesh>
        {/* Turf overhang neatly tucked behind the timber arch brow */}
        <mesh position={[0, 1.98, 1.28]} scale={[1.4, 0.45, 0.68]} castShadow receiveShadow>
          <icosahedronGeometry args={[1.55, 1]} />
          <meshStandardMaterial color="#6E9E4E" roughness={0.88} flatShading />
        </mesh>

        {/* Cream Plaster Facade nestled into the hillside */}
        <mesh position={[0, 0.85, 1.88]} castShadow receiveShadow>
          <boxGeometry args={[3.45, 1.52, 0.72]} />
          <meshStandardMaterial color="#EFE3C8" roughness={0.86} flatShading />
        </mesh>

        {/* Signature Arched Timber Roof Brow Frame */}
        <mesh position={[0, 1.72, 2.02]} castShadow>
          <boxGeometry args={[2.25, 0.32, 0.68]} />
          <meshStandardMaterial color="#7B4B2A" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[-1.38, 1.44, 2.02]} rotation={[0, 0, 0.42]} castShadow>
          <boxGeometry args={[1.42, 0.3, 0.68]} />
          <meshStandardMaterial color="#7B4B2A" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[1.38, 1.44, 2.02]} rotation={[0, 0, -0.42]} castShadow>
          <boxGeometry args={[1.42, 0.3, 0.68]} />
          <meshStandardMaterial color="#7B4B2A" roughness={0.86} flatShading />
        </mesh>
        {/* Warm wooden eaves trim */}
        <mesh position={[0, 1.56, 2.15]} castShadow>
          <boxGeometry args={[1.85, 0.14, 0.38]} />
          <meshStandardMaterial color="#A87042" roughness={0.84} flatShading />
        </mesh>

        {/* Iconic Circular Hobbit Wooden Door */}
        <group position={[0, 0.74, 2.27]}>
          {/* Outer timber arch ring */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.72, 0.72, 0.12, 10]} />
            <meshStandardMaterial color="#693E21" roughness={0.86} flatShading />
          </mesh>
          {/* Inner warm round wooden door */}
          <mesh position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.6, 0.6, 0.1, 10]} />
            <meshStandardMaterial color="#965D34" roughness={0.84} flatShading />
          </mesh>
          {/* Brass doorknob right in the center */}
          <mesh position={[0.14, 0, 0.12]}>
            <octahedronGeometry args={[0.07, 0]} />
            <meshStandardMaterial color="#F2C85B" roughness={0.35} metalness={0.3} />
          </mesh>
        </group>

        {/* Two Warm Glowing Side Windows */}
        {[-1.22, 1.22].map((wx, idx) => (
          <group key={idx} position={[wx, 0.86, 2.26]}>
            <mesh>
              <boxGeometry args={[0.62, 0.54, 0.08]} />
              <meshStandardMaterial color="#693E21" roughness={0.86} flatShading />
            </mesh>
            <mesh position={[0, 0, 0.03]}>
              <boxGeometry args={[0.48, 0.4, 0.06]} />
              <meshStandardMaterial
                color="#FFF2CC"
                emissive="#FFB64A"
                emissiveIntensity={windowGlow}
                roughness={0.45}
              />
            </mesh>
          </group>
        ))}

        {/* Small Brick Chimney poking from the grassy hillside roof */}
        <group position={[1.45, 2.15, 0.45]}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <boxGeometry args={[0.52, 0.92, 0.52]} />
            <meshStandardMaterial color="#B96E4E" roughness={0.9} flatShading />
          </mesh>
          <mesh position={[0, 0.92, 0]} castShadow>
            <boxGeometry args={[0.62, 0.14, 0.62]} />
            <meshStandardMaterial color="#9E593E" roughness={0.9} flatShading />
          </mesh>
          {/* Gentle animated rising chimney smoke puffs */}
          <group ref={smokeGroupRef} position={[0, 1.05, 0]}>
            {[0, 1, 2, 3].map((i) => (
              <mesh key={i}>
                <icosahedronGeometry args={[1, 0]} />
                <meshStandardMaterial
                  color="#F8F5EE"
                  transparent
                  opacity={0.62}
                  roughness={0.9}
                  depthWrite={false}
                  flatShading
                />
              </mesh>
            ))}
          </group>
        </group>

        {/* Leafy hilltop bushes & shade trees crowning the Hobbit burrow */}
        {[
          [-2.35, 1.45, -1.3, 1.05],
          [2.35, 1.5, -1.25, 0.98],
          [0.15, 2.25, -1.55, 0.92],
        ].map(([tx, ty, tz, sc], idx) => (
          <group key={idx} position={[tx, ty, tz]} scale={sc}>
            <mesh position={[0, 0.32, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.15, 0.7, 5]} />
              <meshStandardMaterial color="#6D4B32" roughness={0.9} flatShading />
            </mesh>
            <mesh position={[0, 0.95, 0]} castShadow>
              <icosahedronGeometry args={[0.78, 0]} />
              <meshStandardMaterial color="#588A41" roughness={0.86} flatShading />
            </mesh>
          </group>
        ))}
      </group>

      {/* Warm Cobble & Earth Pathway from Round Door to StationDock */}
      {[1.55, 2.25, 2.95, 3.65].map((z, idx) => (
        <mesh key={idx} position={[idx % 2 === 0 ? -0.08 : 0.1, 0.75, z]} receiveShadow>
          <cylinderGeometry args={[0.42, 0.46, 0.08, 6]} />
          <meshStandardMaterial color="#B98A5C" roughness={0.92} flatShading />
        </mesh>
      ))}

      {/* 3 Warm Glowing Lantern Posts */}
      <LanternPost position={[-1.42, 0.72, 1.75]} lanternGlow={lanternGlow} />
      <LanternPost position={[1.38, 0.72, 2.15]} lanternGlow={lanternGlow} />
      <LanternPost position={[-0.95, 0.72, 3.15]} lanternGlow={lanternGlow} />

      {/* Golden Wheat Patch & Wildflower Garden in Front of the Hobbit Home */}
      <group position={[-2.25, 0.72, 2.45]}>
        {[
          [-0.45, 0],
          [-0.1, 0.2],
          [0.28, -0.1],
          [0.52, 0.25],
          [-0.25, -0.35],
          [0.12, -0.32],
          [-0.55, 0.35],
        ].map(([wx, wz], idx) => (
          <mesh key={idx} position={[wx, 0.28, wz]} rotation={[0.08, idx, -0.06]} castShadow>
            <coneGeometry args={[0.16, 0.56, 5]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#E4C86A' : '#D5B558'}
              roughness={0.85}
              flatShading
            />
          </mesh>
        ))}
      </group>

      {/* Colorful Front Flower Tufts */}
      {[
        [1.95, 0.72, 2.4, '#EF5B5B'],
        [2.35, 0.72, 2.05, '#F5D55C'],
        [2.15, 0.72, 1.55, '#7CA7E8'],
        [-2.75, 0.72, 1.85, '#EF5B5B'],
        [1.25, 0.72, 3.2, '#F5D55C'],
      ].map(([fx, fy, fz, col], idx) => (
        <group key={idx} position={[fx as number, fy as number, fz as number]}>
          <mesh position={[0, 0.12, 0]}>
            <icosahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color="#659648" roughness={0.88} flatShading />
          </mesh>
          <mesh position={[0, 0.26, 0]}>
            <octahedronGeometry args={[0.11, 0]} />
            <meshStandardMaterial color={col as string} roughness={0.78} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}
