import { useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useWorldStore } from '@/store/useWorldStore';
import { InstancedPropGroup, type InstanceTransform } from './InstancedGroups';

interface MeadowThemeProps {
  lampStrength: number;
}

const Y = 1.45;

const PET_PLOT_COORDS: Array<[number, number, string]> = [
  [-6.2, 3.6, 'Ô Pet 1 · Khu Vườn Bình Yên'],
  [-4.2, 3.6, 'Ô Pet 2 · Khu Vườn Bình Yên'],
  [-6.2, 5.6, 'Ô Pet 3 · Khu Vườn Bình Yên'],
  [-4.2, 5.6, 'Ô Pet 4 · Khu Vườn Bình Yên'],
  [-5.2, 7.4, 'Ô Pet 5 · Khu Vườn Bình Yên'],
];

const MEADOW_PINES: Array<[number, number, number]> = [
  [-9.2, -3.5, 1.3], [-8.4, -6.2, 1.15], [-6.2, -8.5, 1.35],
  [-2.6, -9.8, 1.2], [1.6, -9.6, 1.25], [5.8, -8.2, 1.15],
  [8.8, -5.2, 1.28], [9.6, -1.8, 1.1], [-9.6, 1.4, 1.05],
];

const MEADOW_FLOWERS: Array<[number, number, string]> = [
  [-8.2, 5.2, '#F7B7C8'], [-7.8, 6.8, '#FFE08A'], [-2.6, 8.2, '#A5D8F3'],
  [-1.8, 6.8, '#F7B7C8'], [-2.4, 2.2, '#FFE08A'], [-7.8, -0.5, '#F7B7C8'],
  [8.4, 1.4, '#FFE08A'], [9.2, 4.2, '#F7B7C8'], [6.4, -5.2, '#A5D8F3'],
  [0.2, -6.8, '#FFE08A'], [-3.8, -7.8, '#F7B7C8'], [3.2, -7.2, '#F7B7C8'],
];

export function MeadowTheme({ lampStrength }: MeadowThemeProps) {
  const boatRef = useRef<THREE.Group>(null);
  const foamRef = useRef<THREE.Group>(null);
  const showToast = useWorldStore((s) => s.showToast);

  const windowGlow = 0.25 + lampStrength * 2.1;
  const lanternGlow = 0.36 + lampStrength * 2.35;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (boatRef.current) {
      boatRef.current.position.x = 3.2 + Math.sin(t * 0.6) * 0.55;
      boatRef.current.position.z = 2.6 + Math.cos(t * 0.45) * 0.45;
      boatRef.current.rotation.y = Math.sin(t * 0.4) * 0.35 + 0.5;
      boatRef.current.rotation.z = Math.sin(t * 1.4) * 0.06;
    }
    if (foamRef.current) {
      foamRef.current.children.forEach((puff, idx) => {
        const pulse = 0.8 + Math.sin(t * 3.2 + idx * 1.4) * 0.28;
        puff.scale.setScalar(pulse);
      });
    }
  });

  // Instanced Pines & Pastel Wildflowers
  const pineTrunkGeo = useMemo(() => new THREE.CylinderGeometry(0.18, 0.28, 1.3, 5), []);
  const pineCrownGeo = useMemo(() => new THREE.ConeGeometry(1.35, 3.2, 6), []);
  const flowerGeo = useMemo(() => new THREE.OctahedronGeometry(0.26, 0), []);

  const pineTrunkItems = useMemo<InstanceTransform[]>(
    () => MEADOW_PINES.map(([x, z, s]) => ({ position: [x, Y + 0.65 * s, z], scale: s })),
    [],
  );
  const pineCrownItems = useMemo<InstanceTransform[]>(
    () => MEADOW_PINES.map(([x, z, s]) => ({ position: [x, Y + 2.55 * s, z], scale: s })),
    [],
  );
  const flowerItems = useMemo<InstanceTransform[]>(
    () => MEADOW_FLOWERS.map(([x, z, color]) => ({ position: [x, Y + 0.22, z], color })),
    [],
  );

  const handlePetPlotClick = (label: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    showToast('Khu vực trồng Pet — Sắp ra mắt', `${label} · Dự kiến mở ở Phase 3`);
  };

  return (
    <group>
      {/* Layered Meadow Grass Terraces */}
      <mesh position={[-4.5, Y + 0.35, -4.0]} castShadow receiveShadow>
        <cylinderGeometry args={[4.8, 5.3, 0.72, 10]} />
        <meshStandardMaterial color="#9FC57F" roughness={0.88} flatShading />
      </mesh>
      <mesh position={[5.6, Y + 0.3, -4.4]} castShadow receiveShadow>
        <cylinderGeometry args={[3.8, 4.2, 0.6, 9]} />
        <meshStandardMaterial color="#8BB46E" roughness={0.88} flatShading />
      </mesh>

      {/* COZY WOODEN TEAHOUSE / CAFE ON TERRACE */}
      <group position={[-4.6, Y + 0.72, -3.9]} rotation={[0, 0.45, 0]}>
        <mesh position={[0, 0.22, 0.2]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 0.44, 3.9]} />
          <meshStandardMaterial color="#9E9384" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0, 0.46, 0.45]} castShadow receiveShadow>
          <boxGeometry args={[4.6, 0.14, 4.3]} />
          <meshStandardMaterial color="#C69565" roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 1.65, -0.1]} castShadow receiveShadow>
          <boxGeometry args={[3.5, 2.25, 2.9]} />
          <meshStandardMaterial color="#F4EBDC" roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 1.55, 1.38]}>
          <boxGeometry args={[1.65, 1.65, 0.08]} />
          <meshStandardMaterial
            color="#FFF2D6"
            emissive="#FFB854"
            emissiveIntensity={windowGlow}
            roughness={0.48}
          />
        </mesh>
        <mesh position={[0, 3.3, 0.04]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[3.6, 1.75, 4]} />
          <meshStandardMaterial color="#C87053" roughness={0.82} flatShading />
        </mesh>
        <mesh position={[-1.15, 3.55, -0.45]} castShadow>
          <boxGeometry args={[0.45, 0.95, 0.45]} />
          <meshStandardMaterial color="#9E897A" roughness={0.9} flatShading />
        </mesh>
        {/* Hanging Lantern */}
        <mesh position={[1.45, 2.45, 1.62]}>
          <dodecahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial
            color="#FFF0D4"
            emissive="#FFAD46"
            emissiveIntensity={lanternGlow}
            roughness={0.42}
            flatShading
          />
        </mesh>
        {/* Outdoor Tea Table & Ceramic Teapot */}
        <group position={[1.35, 0.54, 2.45]}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <cylinderGeometry args={[0.68, 0.64, 0.1, 7]} />
            <meshStandardMaterial color="#B88356" roughness={0.85} flatShading />
          </mesh>
          <mesh position={[0, 0.21, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.24, 0.42, 6]} />
            <meshStandardMaterial color="#8A5F3D" roughness={0.88} flatShading />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <dodecahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial color="#E6DDD0" roughness={0.45} flatShading />
          </mesh>
        </group>
      </group>

      {/* EXPANDED TURQUOISE LAKE + 2-TIER CASCADING WATERFALL AT ISLAND EDGE */}
      <group position={[3.4, Y + 0.04, 2.2]}>
        {/* Upper lake basin */}
        <mesh position={[0.4, 0, -3.0]} receiveShadow>
          <cylinderGeometry args={[3.2, 3.3, 0.14, 12]} />
          <meshStandardMaterial color="#5FB8C8" roughness={0.26} flatShading />
        </mesh>
        {/* Main central lake */}
        <mesh position={[0, 0, 1.2]} receiveShadow>
          <cylinderGeometry args={[4.1, 4.2, 0.14, 14]} />
          <meshStandardMaterial color="#58B3C4" roughness={0.25} flatShading />
        </mesh>
        {/* Outflow spill channel routed cleanly through Floor-1 Wall Sluice to cliff edge */}
        <mesh position={[6.1, 0, 2.75]} rotation={[0, 1.14, 0]} receiveShadow>
          <boxGeometry args={[2.35, 0.14, 7.6]} />
          <meshStandardMaterial color="#67C0D0" roughness={0.24} flatShading />
        </mesh>

        {/* 2-Tier Cascading Waterfall dropping cleanly off the expanded r=15.4 island cliff */}
        <group position={[10.55, -0.05, 4.3]} rotation={[0, 1.14, 0]}>
          {/* Tier 1 cascade */}
          <mesh position={[0, -1.6, 0.35]}>
            <boxGeometry args={[2.35, 3.2, 0.45]} />
            <meshStandardMaterial
              color="#85D6E3"
              transparent
              opacity={0.86}
              roughness={0.2}
              flatShading
            />
          </mesh>
          {/* Mid-cascade rocky ledge */}
          <mesh position={[0, -3.25, 0.65]} castShadow>
            <boxGeometry args={[3.1, 0.65, 1.35]} />
            <meshStandardMaterial color="#856B56" roughness={0.94} flatShading />
          </mesh>
          {/* Tier 2 lower cascade */}
          <mesh position={[0, -5.2, 1.1]}>
            <boxGeometry args={[2.1, 3.5, 0.42]} />
            <meshStandardMaterial
              color="#9AE2EE"
              transparent
              opacity={0.78}
              roughness={0.2}
              flatShading
            />
          </mesh>
          {/* Animated White Waterfall Foam Puffs */}
          <group ref={foamRef} position={[0, -3.0, 1.0]}>
            {[-0.85, 0, 0.85, -0.5, 0.5].map((fx, idx) => (
              <mesh key={idx} position={[fx, idx >= 3 ? -3.8 : 0.1, idx >= 3 ? 0.3 : 0]}>
                <icosahedronGeometry args={[0.55, 0]} />
                <meshStandardMaterial color="#F7FBFC" roughness={0.85} flatShading />
              </mesh>
            ))}
          </group>
        </group>

        {/* Longer Wooden Arched Bridge with Solid Posts */}
        <group position={[-0.2, 0.44, 1.2]} rotation={[0, 0.32, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[5.4, 0.2, 1.55]} />
            <meshStandardMaterial color="#B58355" roughness={0.85} flatShading />
          </mesh>
          {[-0.7, 0.7].map((rz, idx) => (
            <group key={idx} position={[0, 0.22, rz]}>
              <mesh position={[0, 0.42, 0]} castShadow>
                <boxGeometry args={[5.3, 0.12, 0.12]} />
                <meshStandardMaterial color="#875D3B" roughness={0.86} flatShading />
              </mesh>
              {[-2.35, -0.8, 0.8, 2.35].map((px, pIdx) => (
                <mesh key={pIdx} position={[px, 0.2, 0]} castShadow>
                  <boxGeometry args={[0.12, 0.5, 0.12]} />
                  <meshStandardMaterial color="#754F32" roughness={0.88} flatShading />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      </group>

      {/* Drifting Paper Boat on the Lake */}
      <group ref={boatRef} position={[3.2, Y + 0.18, 2.6]}>
        <mesh castShadow>
          <boxGeometry args={[0.55, 0.22, 1.15]} />
          <meshStandardMaterial color="#FAF5EB" roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0, 0.32, 0]} castShadow>
          <coneGeometry args={[0.42, 0.58, 4]} />
          <meshStandardMaterial color="#FFFDF8" roughness={0.78} flatShading />
        </mesh>
      </group>

      {/* WOODEN WATERFALL GAZEBO (Chòi Nghỉ Gỗ Ngắm Thác) */}
      <group position={[7.4, Y, 7.4]} rotation={[0, -0.95, 0]}>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.1, 2.25, 0.44, 6]} />
          <meshStandardMaterial color="#B58355" roughness={0.86} flatShading />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.75, 1.45, Math.sin(a) * 1.75]} castShadow>
              <cylinderGeometry args={[0.09, 0.11, 2.2, 5]} />
              <meshStandardMaterial color="#754F32" roughness={0.88} flatShading />
            </mesh>
          );
        })}
        <mesh position={[0, 2.95, 0]} castShadow>
          <coneGeometry args={[2.55, 1.35, 6]} />
          <meshStandardMaterial color="#C87053" roughness={0.82} flatShading />
        </mesh>
        <mesh position={[0, 2.15, 0]}>
          <octahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial
            color="#FFF2CC"
            emissive="#FFAD46"
            emissiveIntensity={lanternGlow}
            roughness={0.4}
          />
        </mesh>
      </group>

      {/* FENCED 5-PLOT PET GARDEN AREA */}
      <group>
        {/* Low perimeter fence rails around the Pet Garden */}
        {[
          [-5.2, 2.55, 4.4, 0],
          [-5.2, 9.2, 4.4, 0],
          [-7.4, 5.85, 6.65, Math.PI / 2],
        ].map(([fx, fz, len, rot], idx) => (
          <mesh key={idx} position={[fx, Y + 0.38, fz]} rotation={[0, rot, 0]} castShadow>
            <boxGeometry args={[len, 0.14, 0.12]} />
            <meshStandardMaterial color="#9C714B" roughness={0.86} flatShading />
          </mesh>
        ))}

        {PET_PLOT_COORDS.map(([px, pz, label], idx) => (
          <group
            key={idx}
            position={[px, Y, pz]}
            onClick={handlePetPlotClick(label)}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
            }}
          >
            <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.38, 0.2, 1.38]} />
              <meshStandardMaterial color="#AC7D52" roughness={0.86} flatShading />
            </mesh>
            <mesh position={[0, 0.18, 0]} receiveShadow>
              <boxGeometry args={[1.16, 0.1, 1.16]} />
              <meshStandardMaterial color="#6D4F39" roughness={0.94} flatShading />
            </mesh>
            <mesh position={[0.52, 0.36, -0.48]} castShadow>
              <cylinderGeometry args={[0.035, 0.045, 0.48, 5]} />
              <meshStandardMaterial color="#8A613E" roughness={0.86} flatShading />
            </mesh>
            <mesh position={[0.53, 0.52, -0.48]}>
              <boxGeometry args={[0.32, 0.18, 0.05]} />
              <meshStandardMaterial color="#F2E7D3" roughness={0.8} flatShading />
            </mesh>
          </group>
        ))}
      </group>

      {/* Signature Pastel Sakura & Autumn Maple Trees */}
      {[
        [-8.4, 3.6, 1.25, '#F3B7C4', '#F8CDD7'],
        [-1.6, -7.8, 1.3, '#F3B7C4', '#F8CDD7'],
        [6.8, -4.6, 1.28, '#E6925C', '#F0B06A'],
        [-8.6, -0.6, 1.15, '#E6925C', '#F0B06A'],
      ].map(([tx, tz, sc, c1, c2], idx) => (
        <group key={idx} position={[tx as number, Y, tz as number]} scale={sc as number}>
          <mesh position={[0, 1.05, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.28, 2.1, 5]} />
            <meshStandardMaterial color="#75533E" roughness={0.9} flatShading />
          </mesh>
          <mesh position={[0, 2.5, 0]} castShadow>
            <icosahedronGeometry args={[1.55, 0]} />
            <meshStandardMaterial color={c1 as string} roughness={0.82} flatShading />
          </mesh>
          <mesh position={[0.9, 2.15, 0.42]} castShadow>
            <icosahedronGeometry args={[0.98, 0]} />
            <meshStandardMaterial color={c2 as string} roughness={0.82} flatShading />
          </mesh>
        </group>
      ))}

      {/* Instanced Meadow Pine Grove & Pastel Wildflowers */}
      <InstancedPropGroup geometry={pineTrunkGeo} items={pineTrunkItems} color="#6D4E39" />
      <InstancedPropGroup geometry={pineCrownGeo} items={pineCrownItems} color="#4D7E5C" />
      <InstancedPropGroup geometry={flowerGeo} items={flowerItems} castShadow={false} />
    </group>
  );
}
