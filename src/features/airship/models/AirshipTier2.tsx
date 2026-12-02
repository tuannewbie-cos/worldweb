import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AirshipModelProps } from './AirshipTier1';

function createReinforcedHullGeometry(): THREE.BufferGeometry {
  // Wider mid-tier wooden-bronze hull (~72% of Tier 3)
  const shape = new THREE.Shape();
  shape.moveTo(0, 3.65);
  shape.quadraticCurveTo(1.85, 2.75, 1.82, 0.1);
  shape.quadraticCurveTo(1.72, -2.6, 1.15, -3.35);
  shape.lineTo(-1.15, -3.35);
  shape.quadraticCurveTo(-1.72, -2.6, -1.82, 0.1);
  shape.quadraticCurveTo(-1.85, 2.75, 0, 3.65);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.2,
    bevelEnabled: true,
    bevelThickness: 0.24,
    bevelSize: 0.18,
    bevelSegments: 2,
    curveSegments: 14,
  });
  geo.rotateX(-Math.PI / 2);
  geo.rotateY(Math.PI);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Tier 2 — Level 2 (Day 7): Khinh Hạm Gỗ Đồng (Reinforced Airship)
 * Medium bronze-trimmed wooden airship (~72% of Tier 3) featuring armored bow plate,
 * full deck railings, 2 heavy rear metal turbine pods, arched wooden cabin with warm windows,
 * small glowing cyan energy core pillar, and 2 forward stabilizer fins.
 */
export function AirshipTier2({
  lampStrength,
  propellerSpeed,
  thrustIntensity = 0.2,
}: AirshipModelProps) {
  const leftPropRef = useRef<THREE.Group>(null);
  const rightPropRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.MeshStandardMaterial>(null);
  const coreHaloRef = useRef<THREE.Mesh>(null);

  const hullGeo = useMemo(() => createReinforcedHullGeometry(), []);

  useEffect(() => {
    return () => {
      hullGeo.dispose();
    };
  }, [hullGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    if (leftPropRef.current) leftPropRef.current.rotation.z += dt * propellerSpeed * 1.1;
    if (rightPropRef.current) rightPropRef.current.rotation.z -= dt * propellerSpeed * 1.1;
    if (coreRef.current) {
      const pulse = 0.85 + Math.sin(state.clock.elapsedTime * 2.8) * 0.25;
      coreRef.current.emissiveIntensity = (1.1 + lampStrength * 1.5 + thrustIntensity * 0.7) * pulse;
    }
    if (coreHaloRef.current) {
      coreHaloRef.current.rotation.z = state.clock.elapsedTime * (1.2 + thrustIntensity * 1.4);
    }
  });

  const windowGlow = 0.35 + lampStrength * 2.2;

  return (
    <group>
      {/* Wider Timber Hull with Bronze-Iron Trim */}
      <mesh geometry={hullGeo} position={[0, -0.58, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#7E5333" roughness={0.84} flatShading />
      </mesh>
      {/* Dark Bronze-Iron Side Armor Belt */}
      <mesh position={[0, 0.08, -0.05]} castShadow>
        <boxGeometry args={[3.95, 0.34, 4.9]} />
        <meshStandardMaterial color="#4D4841" roughness={0.6} metalness={0.45} flatShading />
      </mesh>
      {/* Brass Bow Nose Armor Plate (+Z forward) */}
      <mesh position={[0, 0.12, 3.65]} rotation={[0.18, 0, 0]} castShadow>
        <coneGeometry args={[0.95, 1.35, 5]} />
        <meshStandardMaterial color="#B98E4B" roughness={0.48} metalness={0.5} flatShading />
      </mesh>
      {/* Lower Keel Stabilizer */}
      <mesh position={[0, -0.92, -0.2]} castShadow>
        <boxGeometry args={[0.52, 0.45, 5.4]} />
        <meshStandardMaterial color="#4A382B" roughness={0.85} flatShading />
      </mesh>

      {/* Wide Planked Wooden Deck */}
      <mesh position={[0, 0.72, -0.05]} castShadow receiveShadow>
        <boxGeometry args={[3.25, 0.14, 6.2]} />
        <meshStandardMaterial color="#C39360" roughness={0.85} flatShading />
      </mesh>

      {/* Complete Deck Railings */}
      {[-1.58, 1.58].map((rx, idx) => (
        <group key={idx} position={[rx, 1.12, 0.2]}>
          <mesh castShadow>
            <boxGeometry args={[0.12, 0.1, 5.2]} />
            <meshStandardMaterial color="#6D4729" roughness={0.86} flatShading />
          </mesh>
          {[-2.3, -1.15, 0, 1.15, 2.3].map((pz, pIdx) => (
            <mesh key={pIdx} position={[0, -0.18, pz]} castShadow>
              <boxGeometry args={[0.11, 0.42, 0.11]} />
              <meshStandardMaterial color="#593920" roughness={0.88} flatShading />
            </mesh>
          ))}
        </group>
      ))}
      {/* Curved Bow Front Rail */}
      <mesh position={[0, 1.12, 2.82]} castShadow>
        <boxGeometry args={[2.55, 0.12, 0.14]} />
        <meshStandardMaterial color="#B88E4A" roughness={0.5} metalness={0.42} flatShading />
      </mesh>

      {/* 2 Forward Horizontal Stabilizer Fins */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 2.05, 0.35, 1.85]}>
          <mesh position={[-side * 0.25, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.8, 6]} />
            <meshStandardMaterial color="#B58A47" roughness={0.48} metalness={0.5} flatShading />
          </mesh>
          <mesh position={[side * 0.2, 0, 0]} castShadow>
            <sphereGeometry args={[0.26, 8, 6]} />
            <meshStandardMaterial color="#C69A52" roughness={0.44} metalness={0.52} flatShading />
          </mesh>
          <mesh position={[side * 0.65, 0, -0.08]} rotation={[0.12, 0, 0]} castShadow>
            <boxGeometry args={[0.78, 0.08, 0.52]} />
            <meshStandardMaterial color="#8BA2B4" roughness={0.55} metalness={0.35} flatShading />
          </mesh>
        </group>
      ))}

      {/* Small Glowing Cyan Energy Core Pillar in front of Cabin */}
      <group position={[0, 0.8, -0.35]}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[0.52, 0.62, 0.5, 8]} />
          <meshStandardMaterial color="#4B4C50" roughness={0.6} metalness={0.48} flatShading />
        </mesh>
        <mesh position={[0, 0.88, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.82, 8]} />
          <meshStandardMaterial
            ref={coreRef}
            color="#9CF6FF"
            emissive="#3CE6FF"
            emissiveIntensity={1.4}
            roughness={0.22}
            flatShading
          />
        </mesh>
        {/* Brass cap */}
        <mesh position={[0, 1.45, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.44, 0.36, 8]} />
          <meshStandardMaterial color="#C49950" roughness={0.44} metalness={0.55} flatShading />
        </mesh>
        {/* Rotating Cyan Energy Halo Ring */}
        <mesh ref={coreHaloRef} position={[0, 0.88, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.64, 0.045, 5, 16]} />
          <meshStandardMaterial
            color="#B8FBFF"
            emissive="#3CE6FF"
            emissiveIntensity={1.1 + thrustIntensity * 1.4}
            transparent
            opacity={0.78}
          />
        </mesh>
      </group>

      {/* Arched-Roof Wooden Aft Cabin with Warm Glowing Windows */}
      <group position={[0, 0.8, -2.05]}>
        <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.55, 1.65, 2.2]} />
          <meshStandardMaterial color="#6D4A31" roughness={0.84} flatShading />
        </mesh>
        {/* Low arched bronze-ribbed cabin roof */}
        <mesh position={[0, 1.65, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[1.32, 1.32, 2.35, 10, 1, false, -Math.PI / 2, Math.PI]} />
          <meshStandardMaterial color="#58544E" roughness={0.62} metalness={0.42} flatShading />
        </mesh>
        {/* Front & Side Warm Glowing Windows */}
        {[-0.65, 0, 0.65].map((wx, idx) => (
          <mesh key={idx} position={[wx, 1.02, 1.13]}>
            <boxGeometry args={[0.36, 0.48, 0.05]} />
            <meshStandardMaterial
              color="#FFF2CC"
              emissive="#FFB44A"
              emissiveIntensity={windowGlow}
              roughness={0.4}
            />
          </mesh>
        ))}
        {[-0.45, 0.45].map((wz, idx) => (
          <group key={idx}>
            <mesh position={[1.3, 1.0, wz]}>
              <boxGeometry args={[0.05, 0.44, 0.38]} />
              <meshStandardMaterial
                color="#FFF2CC"
                emissive="#FFB44A"
                emissiveIntensity={windowGlow}
                roughness={0.4}
              />
            </mesh>
            <mesh position={[-1.3, 1.0, wz]}>
              <boxGeometry args={[0.05, 0.44, 0.38]} />
              <meshStandardMaterial
                color="#FFF2CC"
                emissive="#FFB44A"
                emissiveIntensity={windowGlow}
                roughness={0.4}
              />
            </mesh>
          </group>
        ))}
        {/* Aft dorsal tail fin */}
        <mesh position={[0, 2.55, -0.55]} rotation={[-0.25, 0, 0]} castShadow>
          <boxGeometry args={[0.1, 1.15, 0.95]} />
          <meshStandardMaterial color="#7C96AB" roughness={0.55} metalness={0.35} flatShading />
        </mesh>
      </group>

      {/* 2 Heavy Metal Rear Turbine Pods (1 per side) */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 2.48, 0.45, -1.75]}>
          {/* Heavy bronze mounting strut */}
          <mesh position={[-side * 0.55, 0, 0]} castShadow>
            <boxGeometry args={[1.05, 0.28, 0.52]} />
            <meshStandardMaterial color="#58524A" roughness={0.62} metalness={0.48} flatShading />
          </mesh>
          {/* Tapered metallic turbine casing */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.56, 0.42, 1.85, 8]} />
            <meshStandardMaterial color="#4F4B45" roughness={0.56} metalness={0.52} flatShading />
          </mesh>
          {/* Twin brass reinforcing bands */}
          {[-0.45, 0.45].map((bz, idx) => (
            <mesh key={idx} position={[0, 0, bz]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.54, 0.54, 0.14, 8]} />
              <meshStandardMaterial color="#C0944D" roughness={0.45} metalness={0.55} flatShading />
            </mesh>
          ))}
          {/* Spinning 4-blade steel propeller */}
          <group ref={side < 0 ? leftPropRef : rightPropRef} position={[0, 0, -1.04]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.14, 0.14, 0.22, 6]} />
              <meshStandardMaterial color="#B98D49" roughness={0.45} metalness={0.55} />
            </mesh>
            {[0, Math.PI / 2].map((ang, idx) => (
              <mesh key={idx} rotation={[0, 0, ang]} castShadow>
                <boxGeometry args={[1.65, 0.22, 0.06]} />
                <meshStandardMaterial color="#8A9AA8" roughness={0.48} metalness={0.48} flatShading />
              </mesh>
            ))}
          </group>
          {/* Reactive Cyan-Amber Thruster Plume */}
          <mesh
            position={[0, 0, -1.25 - thrustIntensity * 0.45]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[1, 0.45 + thrustIntensity * 1.25, 1]}
          >
            <coneGeometry args={[0.38, 1.25, 8]} />
            <meshStandardMaterial
              color="#B8FBFF"
              emissive="#3CE6FF"
              emissiveIntensity={0.85 + thrustIntensity * 2.5}
              transparent
              opacity={Math.min(0.9, 0.22 + thrustIntensity * 0.6)}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
