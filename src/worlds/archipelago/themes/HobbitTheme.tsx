import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InstancedPropGroup, type InstanceTransform } from './InstancedGroups';

interface HobbitThemeProps {
  lampStrength: number;
}

const Y = 1.45;

function HobbitBurrow({
  position,
  rotationY,
  scale,
  doorColor,
  windowGlow,
  hasSmoke = false,
}: {
  position: [number, number, number];
  rotationY: number;
  scale: number;
  doorColor: string;
  windowGlow: number;
  hasSmoke?: boolean;
}) {
  const smokeRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!smokeRef.current) return;
    const t = state.clock.elapsedTime;
    smokeRef.current.children.forEach((child, idx) => {
      const cycle = ((t * 0.34 + idx * 0.25) % 1 + 1) % 1;
      child.position.set(
        Math.sin(t * 1.2 + idx) * 0.22 * cycle,
        cycle * 2.4,
        Math.cos(t * 0.9 + idx) * 0.16 * cycle,
      );
      const s = (0.2 + cycle * 0.36) * (1 - cycle * 0.32);
      child.scale.setScalar(s);
    });
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Lush Green Grassy Hillside Mound cleanly behind facade (zero door overlap) */}
      <mesh position={[0, 1.35, -1.65]} scale={[1.42, 0.82, 0.88]} castShadow receiveShadow>
        <icosahedronGeometry args={[3.4, 1]} />
        <meshStandardMaterial color="#689849" roughness={0.88} flatShading />
      </mesh>
      <mesh position={[-2.95, 0.72, -0.35]} scale={[1.05, 0.65, 0.82]} castShadow receiveShadow>
        <icosahedronGeometry args={[1.95, 1]} />
        <meshStandardMaterial color="#73A353" roughness={0.88} flatShading />
      </mesh>
      <mesh position={[2.95, 0.72, -0.35]} scale={[1.05, 0.65, 0.82]} castShadow receiveShadow>
        <icosahedronGeometry args={[1.95, 1]} />
        <meshStandardMaterial color="#73A353" roughness={0.88} flatShading />
      </mesh>
      <mesh position={[0, 2.75, 1.15]} scale={[1.42, 0.44, 0.62]} castShadow receiveShadow>
        <icosahedronGeometry args={[2.0, 1]} />
        <meshStandardMaterial color="#6F9F4F" roughness={0.88} flatShading />
      </mesh>

      {/* Cream Plaster Facade */}
      <mesh position={[0, 1.15, 2.0]} castShadow receiveShadow>
        <boxGeometry args={[4.6, 2.05, 0.9]} />
        <meshStandardMaterial color="#EFE3C8" roughness={0.86} flatShading />
      </mesh>

      {/* Arched Timber Roof Brow */}
      <mesh position={[0, 2.35, 2.15]} castShadow>
        <boxGeometry args={[3.0, 0.42, 0.85]} />
        <meshStandardMaterial color="#7B4B2A" roughness={0.86} flatShading />
      </mesh>
      <mesh position={[-1.85, 1.95, 2.15]} rotation={[0, 0, 0.42]} castShadow>
        <boxGeometry args={[1.85, 0.38, 0.85]} />
        <meshStandardMaterial color="#7B4B2A" roughness={0.86} flatShading />
      </mesh>
      <mesh position={[1.85, 1.95, 2.15]} rotation={[0, 0, -0.42]} castShadow>
        <boxGeometry args={[1.85, 0.38, 0.85]} />
        <meshStandardMaterial color="#7B4B2A" roughness={0.86} flatShading />
      </mesh>

      {/* Iconic Circular Hobbit Door */}
      <group position={[0, 0.98, 2.5]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.96, 0.96, 0.16, 12]} />
          <meshStandardMaterial color="#693E21" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.8, 0.8, 0.12, 12]} />
          <meshStandardMaterial color={doorColor} roughness={0.82} flatShading />
        </mesh>
        <mesh position={[0.18, 0, 0.16]}>
          <octahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial color="#F2C85B" roughness={0.35} metalness={0.3} />
        </mesh>
      </group>

      {/* Warm Glowing Side Windows */}
      {[-1.62, 1.62].map((wx, idx) => (
        <group key={idx} position={[wx, 1.15, 2.48]}>
          <mesh>
            <boxGeometry args={[0.84, 0.72, 0.1]} />
            <meshStandardMaterial color="#693E21" roughness={0.86} flatShading />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <boxGeometry args={[0.66, 0.54, 0.08]} />
            <meshStandardMaterial
              color="#FFF2CC"
              emissive="#FFB64A"
              emissiveIntensity={windowGlow}
              roughness={0.45}
            />
          </mesh>
        </group>
      ))}

      {/* Brick Chimney + Optional Rising Smoke */}
      <group position={[1.95, 2.95, 0.15]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[0.68, 1.25, 0.68]} />
          <meshStandardMaterial color="#B96E4E" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0, 1.22, 0]} castShadow>
          <boxGeometry args={[0.82, 0.18, 0.82]} />
          <meshStandardMaterial color="#9E593E" roughness={0.9} flatShading />
        </mesh>
        {hasSmoke && (
          <group ref={smokeRef} position={[0, 1.4, 0]}>
            {[0, 1, 2, 3].map((i) => (
              <mesh key={i}>
                <icosahedronGeometry args={[1, 0]} />
                <meshStandardMaterial
                  color="#F8F5EE"
                  transparent
                  opacity={0.6}
                  roughness={0.9}
                  depthWrite={false}
                  flatShading
                />
              </mesh>
            ))}
          </group>
        )}
      </group>
    </group>
  );
}

const LANTERN_POSTS: Array<[number, number]> = [
  [-2.2, 8.2], [2.2, 8.2], [-2.6, 3.8], [1.8, 3.2], [-4.8, 5.2], [3.6, -1.6],
];

const WILDFLOWERS: Array<[number, number, string]> = [
  [-4.6, 7.6, '#F2C94C'], [-3.8, 8.2, '#EF5B5B'], [-5.4, 6.8, '#7CA7E8'],
  [-6.2, 7.4, '#F2C94C'], [-7.2, 5.8, '#EF5B5B'], [-8.2, 4.4, '#F6A96E'],
  [2.6, 8.6, '#F2C94C'], [3.8, 7.8, '#EF5B5B'], [1.4, 7.4, '#7CA7E8'],
  [7.8, 4.8, '#F2C94C'], [8.4, 3.4, '#EF5B5B'], [6.8, 6.4, '#7CA7E8'],
  [-3.2, 0.8, '#F2C94C'], [-2.4, 1.6, '#EF5B5B'], [2.2, 1.4, '#F6A96E'],
  [-8.6, -2.4, '#F2C94C'], [-7.4, -3.6, '#EF5B5B'], [8.2, -3.2, '#F2C94C'],
];

export function HobbitTheme({ lampStrength }: HobbitThemeProps) {
  const wheelRef = useRef<THREE.Group>(null);
  const windowGlow = 0.28 + lampStrength * 2.15;
  const lanternGlow = 0.42 + lampStrength * 2.3;

  useFrame((_, delta) => {
    if (wheelRef.current) {
      wheelRef.current.rotation.x -= delta * 0.75;
    }
  });

  // Instanced Lantern Posts & Wildflowers
  const postGeo = useMemo(() => new THREE.BoxGeometry(0.18, 1.35, 0.18), []);
  const orbGeo = useMemo(() => new THREE.BoxGeometry(0.32, 0.38, 0.32), []);
  const flowerGeo = useMemo(() => new THREE.OctahedronGeometry(0.24, 0), []);

  const postItems = useMemo<InstanceTransform[]>(
    () => LANTERN_POSTS.map(([x, z]) => ({ position: [x, Y + 0.68, z] })),
    [],
  );
  const orbItems = useMemo<InstanceTransform[]>(
    () => LANTERN_POSTS.map(([x, z]) => ({ position: [x, Y + 1.52, z] })),
    [],
  );
  const flowerItems = useMemo<InstanceTransform[]>(
    () => WILDFLOWERS.map(([x, z, color]) => ({ position: [x, Y + 0.25, z], color })),
    [],
  );

  return (
    <group>
      {/* 1 Main Large Hobbit Home + 2 Secondary Smaller Hobbit Homes */}
      <HobbitBurrow
        position={[0, Y, -4.6]}
        rotationY={0}
        scale={1.15}
        doorColor="#965D34"
        windowGlow={windowGlow}
        hasSmoke
      />
      <HobbitBurrow
        position={[-6.8, Y, 0.8]}
        rotationY={0.78}
        scale={0.74}
        doorColor="#4D7E52"
        windowGlow={windowGlow}
        hasSmoke
      />
      <HobbitBurrow
        position={[6.2, Y, -5.6]}
        rotationY={-0.75}
        scale={0.7}
        doorColor="#D1983F"
        windowGlow={windowGlow}
      />

      {/* Village Pond, Stream & Wooden Bridge on East Side */}
      <group position={[5.8, Y + 0.04, 3.2]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[3.4, 3.6, 0.12, 12]} />
          <meshStandardMaterial color="#58AEBC" roughness={0.28} flatShading />
        </mesh>
        <mesh position={[0.4, 0, -3.4]} rotation={[0, 0.15, 0]} receiveShadow>
          <boxGeometry args={[2.1, 0.12, 4.4]} />
          <meshStandardMaterial color="#58AEBC" roughness={0.28} flatShading />
        </mesh>
        {/* Rustic Wooden Footbridge */}
        <group position={[-0.2, 0.34, 0.2]} rotation={[0, 0.25, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[3.9, 0.18, 1.35]} />
            <meshStandardMaterial color="#A87449" roughness={0.86} flatShading />
          </mesh>
          {[-0.6, 0.6].map((rz, idx) => (
            <group key={idx} position={[0, 0.2, rz]}>
              <mesh position={[0, 0.36, 0]} castShadow>
                <boxGeometry args={[3.8, 0.1, 0.1]} />
                <meshStandardMaterial color="#7D5435" roughness={0.88} flatShading />
              </mesh>
              {[-1.6, 0, 1.6].map((px, pIdx) => (
                <mesh key={pIdx} position={[px, 0.18, 0]} castShadow>
                  <boxGeometry args={[0.1, 0.44, 0.1]} />
                  <meshStandardMaterial color="#6D482D" roughness={0.88} flatShading />
                </mesh>
              ))}
            </group>
          ))}
        </group>

        {/* WATERMILL (Cối Xay Nước) with Gently Turning Wooden Wheel */}
        <group position={[1.8, 0, -4.4]}>
          <mesh position={[0.85, 1.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.2, 2.3, 2.2]} />
            <meshStandardMaterial color="#E6DAC2" roughness={0.88} flatShading />
          </mesh>
          <mesh position={[0.85, 2.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.95, 1.25, 4]} />
            <meshStandardMaterial color="#A85B41" roughness={0.84} flatShading />
          </mesh>
          {/* Rotating Wooden Waterwheel */}
          <group ref={wheelRef} position={[-0.45, 1.05, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[1.15, 1.15, 0.34, 8]} />
              <meshStandardMaterial color="#7D5232" roughness={0.88} flatShading />
            </mesh>
            {[0, Math.PI / 4, Math.PI / 2, (Math.PI * 3) / 4].map((ang, idx) => (
              <mesh key={idx} rotation={[ang, 0, 0]} castShadow>
                <boxGeometry args={[0.42, 2.6, 0.14]} />
                <meshStandardMaterial color="#9E6A42" roughness={0.86} flatShading />
              </mesh>
            ))}
          </group>
        </group>
      </group>

      {/* Village Stone Well & Hay Cart in Central Clearing */}
      <group position={[-1.4, Y, 4.8]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.82, 0.92, 0.9, 8]} />
          <meshStandardMaterial color="#999288" roughness={0.92} flatShading />
        </mesh>
        <mesh position={[0, 0.82, 0]}>
          <cylinderGeometry args={[0.62, 0.62, 0.14, 8]} />
          <meshStandardMaterial color="#52A4B5" roughness={0.3} />
        </mesh>
        {[-0.68, 0.68].map((px, idx) => (
          <mesh key={idx} position={[px, 1.35, 0]} castShadow>
            <boxGeometry args={[0.14, 1.45, 0.14]} />
            <meshStandardMaterial color="#6D4B32" roughness={0.88} flatShading />
          </mesh>
        ))}
        <mesh position={[0, 2.25, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.18, 0.72, 4]} />
          <meshStandardMaterial color="#9E583D" roughness={0.85} flatShading />
        </mesh>
      </group>

      {/* Wooden Cart & Golden Haystack */}
      <group position={[-5.2, Y, 6.2]} rotation={[0, 0.4, 0]}>
        <mesh position={[0, 0.52, 0]} castShadow>
          <boxGeometry args={[1.65, 0.55, 1.1]} />
          <meshStandardMaterial color="#8E5E3A" roughness={0.88} flatShading />
        </mesh>
        <mesh position={[0, 0.95, 0]} castShadow>
          <dodecahedronGeometry args={[0.68, 0]} />
          <meshStandardMaterial color="#E2C368" roughness={0.9} flatShading />
        </mesh>
      </group>

      {/* Pumpkin & Sunflower Patch */}
      <group position={[-4.2, Y, 8.2]}>
        {[
          [-0.9, 0.3], [-0.1, -0.2], [0.7, 0.4], [-0.4, 0.8], [0.5, -0.6],
        ].map(([px, pz], idx) => (
          <mesh key={idx} position={[px, 0.28, pz]} castShadow>
            <dodecahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial color="#E67B35" roughness={0.8} flatShading />
          </mesh>
        ))}
        {[-1.5, -1.0, 1.3, 1.8].map((sx, idx) => (
          <group key={idx} position={[sx, 0, -0.4 + (idx % 2) * 0.7]}>
            <mesh position={[0, 0.65, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.06, 1.3, 4]} />
              <meshStandardMaterial color="#588A42" roughness={0.86} />
            </mesh>
            <mesh position={[0, 1.35, 0.05]} rotation={[0.2, 0, 0]}>
              <cylinderGeometry args={[0.26, 0.26, 0.08, 7]} />
              <meshStandardMaterial color="#F4CB46" roughness={0.78} flatShading />
            </mesh>
          </group>
        ))}
      </group>

      {/* Broad Ancient Oak Trees & Lakeside Weeping Willow */}
      {[
        [-0.4, -8.8, 1.45, '#4A7B3B'],
        [-8.8, -4.6, 1.25, '#548743'],
        [8.6, -1.2, 1.2, '#62944D'],
        [7.6, 6.2, 1.15, '#689C56'],
      ].map(([tx, tz, sc, col], idx) => (
        <group key={idx} position={[tx as number, Y, tz as number]} scale={sc as number}>
          <mesh position={[0, 1.25, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.44, 2.5, 6]} />
            <meshStandardMaterial color="#67462E" roughness={0.9} flatShading />
          </mesh>
          <mesh position={[0, 3.1, 0]} castShadow receiveShadow>
            <icosahedronGeometry args={[2.1, 1]} />
            <meshStandardMaterial color={col as string} roughness={0.86} flatShading />
          </mesh>
          <mesh position={[1.2, 2.6, 0.6]} castShadow>
            <icosahedronGeometry args={[1.3, 0]} />
            <meshStandardMaterial color={col as string} roughness={0.86} flatShading />
          </mesh>
        </group>
      ))}

      {/* Winding Dirt Pathway from Main Burrow to Airship Dock */}
      {[9.8, 8.2, 6.6, 5.0, 3.4, 1.8, 0.2].map((pz, idx) => (
        <mesh key={idx} position={[Math.sin(idx * 0.7) * 0.5, Y + 0.05, pz]} receiveShadow>
          <cylinderGeometry args={[0.85, 0.92, 0.1, 7]} />
          <meshStandardMaterial color="#B98A5C" roughness={0.92} flatShading />
        </mesh>
      ))}

      {/* Instanced Warm Lantern Posts & Colorful Wildflowers */}
      <InstancedPropGroup geometry={postGeo} items={postItems} color="#8A5B36" />
      <InstancedPropGroup
        geometry={orbGeo}
        items={orbItems}
        color="#FFF2CC"
        emissive="#FFB24C"
        emissiveIntensity={lanternGlow}
        castShadow={false}
      />
      <InstancedPropGroup geometry={flowerGeo} items={flowerItems} castShadow={false} />
    </group>
  );
}
