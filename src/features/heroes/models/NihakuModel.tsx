import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';

/**
 * Stylized low-poly prototype model for Nihaku Gestfel (6★ Lightning Endgame Pinnacle).
 * Dark gold-white trimmed armor/cloak encircled by rotating emissive blue-white lightning arcs.
 */
export function NihakuModel() {
  const arcGroupRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (arcGroupRef.current) {
      arcGroupRef.current.rotation.y = t * 2.4;
    }
    if (haloRef.current) {
      haloRef.current.rotation.z = -t * 1.4;
    }
  });

  return (
    <group scale={1.24}>
      {/* Armored Greaves */}
      <mesh position={[-0.16, 0.22, 0]} castShadow>
        <boxGeometry args={[0.18, 0.44, 0.22]} />
        <meshStandardMaterial color="#1E293B" roughness={0.65} flatShading />
      </mesh>
      <mesh position={[0.16, 0.22, 0]} castShadow>
        <boxGeometry args={[0.18, 0.44, 0.22]} />
        <meshStandardMaterial color="#1E293B" roughness={0.65} flatShading />
      </mesh>

      {/* Regal Dark-Gold Torso & Flowing White-Trimmed Mantle */}
      <mesh position={[0, 0.82, 0]} castShadow>
        <boxGeometry args={[0.56, 0.72, 0.34]} />
        <meshStandardMaterial color="#171E30" roughness={0.65} flatShading />
      </mesh>
      <mesh position={[0, 0.78, -0.22]} rotation={[0.18, 0, 0]} castShadow>
        <boxGeometry args={[0.64, 1.05, 0.08]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.72} flatShading />
      </mesh>
      {/* Golden Pauldrons */}
      {[-0.36, 0.36].map((x, i) => (
        <mesh key={i} position={[x, 1.12, 0]} castShadow>
          <dodecahedronGeometry args={[0.17, 0]} />
          <meshStandardMaterial color="#EAB308" roughness={0.38} metalness={0.6} flatShading />
        </mesh>
      ))}

      {/* Head & Silver-White Hair */}
      <mesh position={[0, 1.42, 0]} castShadow>
        <dodecahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial color="#F5DFD0" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0, 1.5, -0.02]} castShadow>
        <dodecahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.65} flatShading />
      </mesh>

      {/* Lightning Spear-Blade */}
      <group position={[0.46, 0.85, 0.15]} rotation={[0.15, 0, -0.1]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.035, 0.04, 1.85, 6]} />
          <meshStandardMaterial color="#EAB308" roughness={0.35} metalness={0.6} />
        </mesh>
        <mesh position={[0, 1.06, 0]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial
            color="#E0F2FE"
            emissive="#38BDF8"
            emissiveIntensity={3.0}
            flatShading
          />
        </mesh>
      </group>

      {/* Orbiting Emissive Blue-White Lightning Arcs */}
      <mesh ref={haloRef} position={[0, 1.02, 0]} rotation={[Math.PI / 2, 0.22, 0]}>
        <torusGeometry args={[0.78, 0.03, 5, 18]} />
        <meshStandardMaterial
          color="#E0F2FE"
          emissive="#7DD3FC"
          emissiveIntensity={2.8}
        />
      </mesh>
      <group ref={arcGroupRef} position={[0, 0.98, 0]}>
        {[0, 1, 2, 3].map((idx) => {
          const a = (idx / 4) * Math.PI * 2;
          return (
            <mesh
              key={idx}
              position={[Math.cos(a) * 0.72, (idx % 2 === 0 ? 0.18 : -0.18), Math.sin(a) * 0.72]}
              rotation={[0.3, -a, 0.45]}
            >
              <boxGeometry args={[0.055, 0.46, 0.055]} />
              <meshStandardMaterial
                color="#F0F9FF"
                emissive="#38BDF8"
                emissiveIntensity={3.2}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
