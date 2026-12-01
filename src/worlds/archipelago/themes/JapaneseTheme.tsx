import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InstancedPropGroup, type InstanceTransform } from './InstancedGroups';

interface JapaneseThemeProps {
  lampStrength: number;
}

const Y = 1.45;

// Dense bamboo groves around west, north, and east ridges
const BAMBOO_COORDS: Array<[number, number, number]> = [
  [-9.8, 0.4, 7.6], [-10.4, -0.5, 8.2], [-9.2, -1.2, 6.8], [-10.1, -2.0, 7.9],
  [-8.8, -3.5, 7.4], [-9.6, -4.4, 8.4], [-8.4, -5.2, 6.9], [-9.2, -6.1, 7.8],
  [-7.2, -7.8, 8.1], [-6.4, -8.6, 7.2], [-5.4, -9.2, 7.9], [-4.5, -9.6, 6.8],
  [8.6, -4.8, 7.8], [9.4, -4.0, 8.4], [9.9, -3.1, 7.2], [8.8, -2.2, 7.6],
  [9.8, 2.2, 7.5], [10.3, 3.1, 8.1], [9.2, 3.9, 6.9], [9.6, 4.8, 7.4],
  [-8.6, 4.8, 6.8], [-9.3, 5.6, 7.6], [-7.9, 6.2, 6.4], [-8.8, 6.9, 7.2],
  [6.4, -8.5, 7.6], [7.2, -7.8, 8.3], [5.4, -9.1, 7.1], [4.2, -9.6, 7.8],
];

const SAKURA_TREES: Array<[number, number, number, boolean]> = [
  [-7.4, 6.8, 1.25, false],
  [-6.8, -4.2, 1.35, false],
  [8.2, 6.4, 1.1, false],
  [3.4, -8.4, 1.3, false],
  [-2.8, -9.2, 1.2, true],
  [9.2, -0.4, 1.12, true],
  [-8.4, 1.8, 1.1, true],
  [6.6, 8.2, 1.0, false],
];

const LANTERN_COORDS: Array<[number, number]> = [
  [-1.9, 7.4], [1.9, 7.4],
  [-1.9, 3.2], [1.9, 3.2],
  [-4.2, 0.2], [4.4, -0.5],
  [6.2, 2.4], [-5.2, 5.4],
];

export function JapaneseTheme({ lampStrength }: JapaneseThemeProps) {
  const koiGroupRef = useRef<THREE.Group>(null);
  const windowGlow = 0.25 + lampStrength * 2.15;
  const lanternGlow = 0.38 + lampStrength * 2.3;

  // Instanced Bamboo Stalks + Leaf Crowns
  const bambooGeo = useMemo(() => new THREE.CylinderGeometry(0.11, 0.14, 1, 5), []);
  const bambooLeafGeo = useMemo(() => new THREE.ConeGeometry(0.45, 0.95, 5), []);
  const bambooItems = useMemo<InstanceTransform[]>(
    () =>
      BAMBOO_COORDS.map(([x, z, h], idx) => ({
        position: [x, Y + h / 2, z],
        scale: [1, h, 1],
        color: idx % 2 === 0 ? '#6EA854' : '#7EB962',
      })),
    [],
  );
  const bambooLeafItems = useMemo<InstanceTransform[]>(
    () =>
      BAMBOO_COORDS.map(([x, z, h], idx) => ({
        position: [x + 0.16, Y + h - 0.2, z],
        rotation: [0, idx * 0.8, 0.32],
        color: '#588E44',
      })),
    [],
  );

  // Instanced Stone Garden Lanterns (Tōrō)
  const lanternPostGeo = useMemo(() => new THREE.BoxGeometry(0.3, 1.05, 0.3), []);
  const lanternCoreGeo = useMemo(() => new THREE.BoxGeometry(0.44, 0.44, 0.44), []);
  const lanternRoofGeo = useMemo(() => new THREE.ConeGeometry(0.56, 0.36, 4), []);

  const lanternPostItems = useMemo<InstanceTransform[]>(
    () => LANTERN_COORDS.map(([x, z]) => ({ position: [x, Y + 0.52, z] })),
    [],
  );
  const lanternCoreItems = useMemo<InstanceTransform[]>(
    () => LANTERN_COORDS.map(([x, z]) => ({ position: [x, Y + 1.24, z] })),
    [],
  );
  const lanternRoofItems = useMemo<InstanceTransform[]>(
    () =>
      LANTERN_COORDS.map(([x, z]) => ({
        position: [x, Y + 1.62, z],
        rotation: [0, Math.PI / 4, 0],
      })),
    [],
  );

  // Stylized swimming Koi fish in the turquoise pond
  useFrame((state) => {
    if (!koiGroupRef.current) return;
    const t = state.clock.elapsedTime;
    koiGroupRef.current.children.forEach((fish, idx) => {
      const a = t * (0.45 + idx * 0.12) + idx * 2.1;
      const rx = 2.0 + (idx % 2) * 0.7;
      const rz = 2.6 - (idx % 2) * 0.5;
      const x = 4.6 + Math.cos(a) * rx;
      const z = 3.2 + Math.sin(a) * rz;
      const dx = -Math.sin(a) * rx;
      const dz = Math.cos(a) * rz;
      fish.position.set(x, Y + 0.14, z);
      fish.rotation.y = Math.atan2(dx, dz);
    });
  });

  return (
    <group>
      {/* Winding Turquoise Koi Pond on East-Front Quadrant */}
      <group position={[4.6, Y + 0.04, 3.1]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[3.6, 3.8, 0.12, 12]} />
          <meshStandardMaterial
            color="#4FAAB8"
            emissive="#144858"
            emissiveIntensity={0.16}
            roughness={0.26}
            flatShading
          />
        </mesh>
        <mesh position={[-1.4, 0, -2.5]} receiveShadow>
          <cylinderGeometry args={[2.3, 2.4, 0.12, 10]} />
          <meshStandardMaterial
            color="#55B0BE"
            emissive="#144858"
            emissiveIntensity={0.16}
            roughness={0.26}
            flatShading
          />
        </mesh>
        {/* Pond stepping stones & lily pads */}
        {[
          [-1.8, 0.1, 1.5, 0.55, '#9A9EA4'],
          [-0.8, 0.1, 2.1, 0.48, '#9A9EA4'],
          [1.6, 0.09, 1.4, 0.42, '#5F9A52'],
          [2.1, 0.09, -0.8, 0.48, '#5F9A52'],
          [-0.4, 0.09, -1.9, 0.4, '#5F9A52'],
        ].map(([px, py, pz, r, col], idx) => (
          <mesh key={idx} position={[px as number, py as number, pz as number]} receiveShadow>
            <cylinderGeometry args={[r as number, (r as number) * 1.05, 0.08, 6]} />
            <meshStandardMaterial color={col as string} roughness={0.85} flatShading />
          </mesh>
        ))}

        {/* Red Arched Wooden Bridge (Taiko-bashi) spanning the Koi Pond */}
        <group position={[0.1, 0.42, 0.25]} rotation={[0, -0.45, 0]}>
          <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 0.2, 1.5]} />
            <meshStandardMaterial color="#B94035" roughness={0.82} flatShading />
          </mesh>
          {[-0.68, 0.68].map((rz, idx) => (
            <group key={idx} position={[0, 0.42, rz]}>
              <mesh position={[0, 0.45, 0]} castShadow>
                <boxGeometry args={[4.4, 0.14, 0.14]} />
                <meshStandardMaterial color="#C84639" roughness={0.8} flatShading />
              </mesh>
              {[-1.9, -0.65, 0.65, 1.9].map((px, pIdx) => (
                <mesh key={pIdx} position={[px, 0.2, 0]} castShadow>
                  <boxGeometry args={[0.14, 0.58, 0.14]} />
                  <meshStandardMaterial color="#A8362B" roughness={0.82} flatShading />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      </group>

      {/* Stylized Swimming Koi Fish */}
      <group ref={koiGroupRef}>
        {['#FF6B4A', '#FFF6EA', '#FF9F43'].map((col, idx) => (
          <mesh key={idx} scale={[0.16, 0.1, 0.42]}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={col} roughness={0.45} flatShading />
          </mesh>
        ))}
      </group>

      {/* Zen Rock Garden (Karesansui) on West-Front Quadrant */}
      <group position={[-5.6, Y + 0.05, 3.2]}>
        {/* Timber garden border */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[4.8, 0.22, 4.2]} />
          <meshStandardMaterial color="#6D4B34" roughness={0.88} flatShading />
        </mesh>
        {/* Raked white gravel sand */}
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[4.4, 0.14, 3.8]} />
          <meshStandardMaterial color="#EAE5D8" roughness={0.94} flatShading />
        </mesh>
        {/* Subtle raked zen ripples */}
        {[-1.2, -0.4, 0.4, 1.2].map((rz, idx) => (
          <mesh key={idx} position={[0, 0.17, rz]} receiveShadow>
            <boxGeometry args={[4.1, 0.03, 0.12]} />
            <meshStandardMaterial color="#DCD6C6" roughness={0.95} />
          </mesh>
        ))}
        {/* Sculpted Zen Stones */}
        <mesh position={[-1.0, 0.55, -0.5]} castShadow>
          <dodecahedronGeometry args={[0.72, 0]} />
          <meshStandardMaterial color="#7C8086" roughness={0.92} flatShading />
        </mesh>
        <mesh position={[0.95, 0.42, 0.65]} castShadow>
          <dodecahedronGeometry args={[0.52, 0]} />
          <meshStandardMaterial color="#8A8E94" roughness={0.92} flatShading />
        </mesh>
      </group>

      {/* Grand Entrance Torii Gate + Approach Torii Walkway (Senbon-Torii mini row) */}
      <group position={[0, Y, 9.2]}>
        {[-1.85, 1.85].map((px, idx) => (
          <mesh key={idx} position={[px, 2.25, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.24, 4.5, 6]} />
            <meshStandardMaterial color="#C94538" roughness={0.8} flatShading />
          </mesh>
        ))}
        <mesh position={[0, 3.6, 0]} castShadow>
          <boxGeometry args={[4.7, 0.28, 0.28]} />
          <meshStandardMaterial color="#C94538" roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0, 4.45, 0]} castShadow>
          <boxGeometry args={[5.3, 0.36, 0.42]} />
          <meshStandardMaterial color="#B83B2F" roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0, 4.68, 0]} castShadow>
          <boxGeometry args={[5.5, 0.16, 0.48]} />
          <meshStandardMaterial color="#4D3728" roughness={0.86} flatShading />
        </mesh>
      </group>

      {/* Row of 4 Smaller Red Torii Gates along Stone Pathway */}
      {[6.6, 4.9, 3.2, 1.5].map((tz, idx) => (
        <group key={idx} position={[0, Y, tz]}>
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <boxGeometry args={[2.2, 0.12, 1.4]} />
            <meshStandardMaterial color="#CFC9BD" roughness={0.9} flatShading />
          </mesh>
          {[-1.0, 1.0].map((px, pIdx) => (
            <mesh key={pIdx} position={[px, 1.25, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.12, 2.5, 5]} />
              <meshStandardMaterial color="#C94538" roughness={0.8} flatShading />
            </mesh>
          ))}
          <mesh position={[0, 2.45, 0]} castShadow>
            <boxGeometry args={[2.75, 0.2, 0.22]} />
            <meshStandardMaterial color="#B83B2F" roughness={0.8} flatShading />
          </mesh>
        </group>
      ))}

      {/* GRAND 3-TIER JAPANESE PAGODA TEMPLE (Moss-Green Curved Roofs + Warm Orange Trim) */}
      <group position={[0, Y, -4.4]}>
        <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 0.7, 5.8]} />
          <meshStandardMaterial color="#8E9094" roughness={0.92} flatShading />
        </mesh>
        {/* Tier 1 */}
        <mesh position={[0, 1.85, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.4, 2.3, 4.6]} />
          <meshStandardMaterial color="#F2E9DA" roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 1.78, 2.33]}>
          <boxGeometry args={[2.4, 1.85, 0.08]} />
          <meshStandardMaterial
            color="#FFF2D0"
            emissive="#FFB64C"
            emissiveIntensity={windowGlow}
            roughness={0.45}
          />
        </mesh>
        <mesh position={[0, 3.12, 0]} castShadow>
          <boxGeometry args={[7.1, 0.26, 6.2]} />
          <meshStandardMaterial color="#DE803E" roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0, 3.95, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[5.35, 1.65, 4]} />
          <meshStandardMaterial color="#5A884A" roughness={0.82} flatShading />
        </mesh>
        {/* Tier 2 */}
        <mesh position={[0, 5.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.9, 1.75, 3.35]} />
          <meshStandardMaterial color="#F3EADD" roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 5.2, 1.7]}>
          <boxGeometry args={[1.7, 1.05, 0.08]} />
          <meshStandardMaterial
            color="#FFF2D0"
            emissive="#FFB64C"
            emissiveIntensity={windowGlow}
            roughness={0.45}
          />
        </mesh>
        <mesh position={[0, 6.18, 0]} castShadow>
          <boxGeometry args={[5.3, 0.22, 4.6]} />
          <meshStandardMaterial color="#E08442" roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0, 6.95, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[4.0, 1.5, 4]} />
          <meshStandardMaterial color="#659453" roughness={0.82} flatShading />
        </mesh>
        {/* Tier 3 Top Sanctuary */}
        <mesh position={[0, 7.95, 0]} castShadow>
          <boxGeometry args={[2.5, 1.25, 2.2]} />
          <meshStandardMaterial color="#F4ECDF" roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 8.7, 0]} castShadow>
          <boxGeometry args={[3.5, 0.18, 3.1]} />
          <meshStandardMaterial color="#E58A44" roughness={0.78} flatShading />
        </mesh>
        <mesh position={[0, 9.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.65, 1.45, 4]} />
          <meshStandardMaterial color="#6D9D5A" roughness={0.82} flatShading />
        </mesh>
        <mesh position={[0, 10.45, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.14, 1.15, 5]} />
          <meshStandardMaterial color="#EAB34B" roughness={0.45} metalness={0.35} flatShading />
        </mesh>
      </group>

      {/* Lakeside Tea Pavilion (Chashitsu) overlooking the Koi Pond */}
      <group position={[6.8, Y, -1.8]} rotation={[0, -0.78, 0]}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.5, 3.0]} />
          <meshStandardMaterial color="#9E744D" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 1.65, 2.4]} />
          <meshStandardMaterial color="#F2E8D8" roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 1.25, 1.23]}>
          <boxGeometry args={[1.45, 1.15, 0.06]} />
          <meshStandardMaterial
            color="#FFF2D0"
            emissive="#FFB64C"
            emissiveIntensity={windowGlow}
            roughness={0.45}
          />
        </mesh>
        <mesh position={[0, 2.58, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.8, 1.25, 4]} />
          <meshStandardMaterial color="#5E8B4C" roughness={0.82} flatShading />
        </mesh>
      </group>

      {/* Pastel Pink Sakura & Red Autumn Maple Trees */}
      {SAKURA_TREES.map(([tx, tz, sc, isMaple], idx) => (
        <group key={idx} position={[tx, Y, tz]} scale={sc}>
          <mesh position={[0, 1.15, 0]} rotation={[0.05, 0, -0.05]} castShadow>
            <cylinderGeometry args={[0.2, 0.3, 2.3, 5]} />
            <meshStandardMaterial color="#6D4E3B" roughness={0.9} flatShading />
          </mesh>
          <mesh position={[0, 2.75, 0]} castShadow receiveShadow>
            <icosahedronGeometry args={[1.65, 0]} />
            <meshStandardMaterial
              color={isMaple ? '#D85A44' : '#F4B6C7'}
              roughness={0.82}
              flatShading
            />
          </mesh>
          <mesh position={[1.05, 2.35, 0.45]} castShadow>
            <icosahedronGeometry args={[1.05, 0]} />
            <meshStandardMaterial
              color={isMaple ? '#E67A4E' : '#FAD0DC'}
              roughness={0.82}
              flatShading
            />
          </mesh>
          <mesh position={[-0.95, 2.42, -0.4]} castShadow>
            <icosahedronGeometry args={[0.98, 0]} />
            <meshStandardMaterial
              color={isMaple ? '#C94836' : '#F1A7BC'}
              roughness={0.82}
              flatShading
            />
          </mesh>
        </group>
      ))}

      {/* Instanced Tall Bamboo Forests (2 draw calls) */}
      <InstancedPropGroup geometry={bambooGeo} items={bambooItems} />
      <InstancedPropGroup geometry={bambooLeafGeo} items={bambooLeafItems} />

      {/* Instanced Stone Tōrō Lanterns (3 draw calls) */}
      <InstancedPropGroup geometry={lanternPostGeo} items={lanternPostItems} color="#8D8B86" />
      <InstancedPropGroup
        geometry={lanternCoreGeo}
        items={lanternCoreItems}
        color="#FFF2CC"
        emissive="#FFB24C"
        emissiveIntensity={lanternGlow}
        castShadow={false}
      />
      <InstancedPropGroup geometry={lanternRoofGeo} items={lanternRoofItems} color="#767A7C" />
    </group>
  );
}
