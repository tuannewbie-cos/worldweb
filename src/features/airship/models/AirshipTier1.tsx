import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface AirshipModelProps {
  lampStrength: number;
  propellerSpeed: number;
  thrustIntensity?: number;
}

function createSkiffHullGeometry(): THREE.BufferGeometry {
  // Simple tapered wooden boat hull shape extruded vertically, bow pointing +Z
  const shape = new THREE.Shape();
  shape.moveTo(0, 2.35);
  shape.quadraticCurveTo(1.05, 1.4, 1.05, -0.35);
  shape.quadraticCurveTo(0.95, -1.75, 0.55, -2.05);
  shape.lineTo(-0.55, -2.05);
  shape.quadraticCurveTo(-0.95, -1.75, -1.05, -0.35);
  shape.quadraticCurveTo(-1.05, 1.4, 0, 2.35);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.72,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.1,
    bevelSegments: 2,
    curveSegments: 10,
  });
  // Rotate so shape Y maps to +Z (bow forward) and extrusion goes along +Y
  geo.rotateX(-Math.PI / 2);
  geo.rotateY(Math.PI);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Tier 1 — Level 1 (Day 1): Thuyền Bay Gỗ Nhỏ (Wooden Skiff)
 * Humble rustic wooden skiff (~45% size of Tier 3) with twin wooden wind-propellers,
 * open helm wheel, bow warm lantern post, and small cloth tail rudder fin.
 */
export function AirshipTier1({
  lampStrength,
  propellerSpeed,
  thrustIntensity = 0.2,
}: AirshipModelProps) {
  const leftPropRef = useRef<THREE.Group>(null);
  const rightPropRef = useRef<THREE.Group>(null);
  const rudderRef = useRef<THREE.Mesh>(null);

  const hullGeo = useMemo(() => createSkiffHullGeometry(), []);

  useEffect(() => {
    return () => {
      hullGeo.dispose();
    };
  }, [hullGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    if (leftPropRef.current) leftPropRef.current.rotation.z += dt * propellerSpeed;
    if (rightPropRef.current) rightPropRef.current.rotation.z -= dt * propellerSpeed;
    if (rudderRef.current) {
      rudderRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 2.2) * 0.14;
    }
  });

  const lanternGlow = 0.55 + lampStrength * 2.4;

  return (
    <group>
      {/* Simple tapered wooden boat hull (+Z forward) */}
      <mesh geometry={hullGeo} position={[0, -0.32, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#8F5E38" roughness={0.88} flatShading />
      </mesh>
      {/* Lower wooden keel ridge */}
      <mesh position={[0, -0.52, -0.05]} castShadow>
        <boxGeometry args={[0.32, 0.28, 3.6]} />
        <meshStandardMaterial color="#674225" roughness={0.92} flatShading />
      </mesh>

      {/* Flat planked wooden deck */}
      <mesh position={[0, 0.48, -0.05]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.1, 3.35]} />
        <meshStandardMaterial color="#BD8B5A" roughness={0.86} flatShading />
      </mesh>

      {/* Low rustic wooden side railings */}
      {[-0.86, 0.86].map((rx, idx) => (
        <group key={idx} position={[rx, 0.78, -0.05]}>
          <mesh castShadow>
            <boxGeometry args={[0.09, 0.08, 3.1]} />
            <meshStandardMaterial color="#754C2C" roughness={0.88} flatShading />
          </mesh>
          {[-1.3, -0.45, 0.45, 1.3].map((pz, pIdx) => (
            <mesh key={pIdx} position={[0, -0.15, pz]} castShadow>
              <boxGeometry args={[0.09, 0.34, 0.09]} />
              <meshStandardMaterial color="#674225" roughness={0.9} flatShading />
            </mesh>
          ))}
        </group>
      ))}
      {/* Stern back rail */}
      <mesh position={[0, 0.78, -1.62]} castShadow>
        <boxGeometry args={[1.76, 0.1, 0.1]} />
        <meshStandardMaterial color="#754C2C" roughness={0.88} flatShading />
      </mesh>

      {/* Small Open Aft Helm & Wooden Ship Wheel */}
      <group position={[0, 0.54, -1.12]}>
        <mesh position={[0, 0.36, 0]} castShadow>
          <boxGeometry args={[0.32, 0.72, 0.28]} />
          <meshStandardMaterial color="#6D4629" roughness={0.88} flatShading />
        </mesh>
        {/* Wooden steering wheel */}
        <group position={[0, 0.64, 0.18]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.26, 0.035, 5, 8]} />
            <meshStandardMaterial color="#9E6A3E" roughness={0.82} flatShading />
          </mesh>
          <mesh>
            <boxGeometry args={[0.56, 0.05, 0.05]} />
            <meshStandardMaterial color="#7A4F2D" roughness={0.85} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.05, 0.56, 0.05]} />
            <meshStandardMaterial color="#7A4F2D" roughness={0.85} />
          </mesh>
        </group>
        {/* Rustic supply crate & rope coil on mid deck */}
        <mesh position={[-0.42, 0.22, 1.15]} castShadow>
          <boxGeometry args={[0.48, 0.42, 0.48]} />
          <meshStandardMaterial color="#A87447" roughness={0.88} flatShading />
        </mesh>
      </group>

      {/* Pair of Side Wooden Wind-Propeller Pods */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 1.48, 0.25, -0.25]}>
          {/* Wooden mounting strut */}
          <mesh position={[-side * 0.32, 0, 0]} castShadow>
            <boxGeometry args={[0.68, 0.16, 0.22]} />
            <meshStandardMaterial color="#674225" roughness={0.9} flatShading />
          </mesh>
          {/* Compact wooden wind-engine barrel */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.28, 0.92, 6]} />
            <meshStandardMaterial color="#7C5131" roughness={0.86} flatShading />
          </mesh>
          {/* Iron band around barrel */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.285, 0.285, 0.16, 6]} />
            <meshStandardMaterial color="#4B4C50" roughness={0.65} metalness={0.35} flatShading />
          </mesh>
          {/* Spinning 4-blade wooden propeller */}
          <group ref={side < 0 ? leftPropRef : rightPropRef} position={[0, 0, -0.54]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.08, 0.08, 0.12, 5]} />
              <meshStandardMaterial color="#59402B" roughness={0.85} />
            </mesh>
            {[0, Math.PI / 2].map((ang, idx) => (
              <mesh key={idx} rotation={[0, 0, ang]} castShadow>
                <boxGeometry args={[1.18, 0.16, 0.04]} />
                <meshStandardMaterial color="#D4A672" roughness={0.82} flatShading />
              </mesh>
            ))}
          </group>
          {/* Warm amber engine exhaust glow scaling with thrust */}
          <mesh
            position={[0, 0, -0.68 - thrustIntensity * 0.22]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[1, 0.45 + thrustIntensity * 1.1, 1]}
          >
            <coneGeometry args={[0.19, 0.72, 6]} />
            <meshStandardMaterial
              color="#FFE7A6"
              emissive="#FF9D3B"
              emissiveIntensity={0.6 + thrustIntensity * 2.2}
              transparent
              opacity={Math.min(0.88, 0.2 + thrustIntensity * 0.6)}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      {/* Bow Warm Glowing Lantern Post */}
      <group position={[0, 0.52, 1.78]}>
        <mesh position={[0, 0.52, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.07, 1.05, 5]} />
          <meshStandardMaterial color="#634025" roughness={0.88} flatShading />
        </mesh>
        <mesh position={[0, 1.0, 0.16]} castShadow>
          <boxGeometry args={[0.08, 0.08, 0.36]} />
          <meshStandardMaterial color="#634025" roughness={0.88} flatShading />
        </mesh>
        <mesh position={[0, 0.82, 0.3]}>
          <octahedronGeometry args={[0.18, 0]} />
          <meshStandardMaterial
            color="#FFF2CC"
            emissive="#FFB24C"
            emissiveIntensity={lanternGlow}
            roughness={0.35}
            flatShading
          />
        </mesh>
      </group>

      {/* Small Cloth Tail Rudder Fin at Stern */}
      <group position={[0, 0.52, -2.02]}>
        <mesh position={[0, 0.38, -0.15]} rotation={[0.28, 0, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.06, 1.05, 5]} />
          <meshStandardMaterial color="#6D4629" roughness={0.88} flatShading />
        </mesh>
        <mesh ref={rudderRef} position={[0, 0.36, -0.58]} castShadow>
          <boxGeometry args={[0.06, 0.72, 0.92]} />
          <meshStandardMaterial color="#EFE6D3" roughness={0.82} flatShading />
        </mesh>
      </group>
    </group>
  );
}
