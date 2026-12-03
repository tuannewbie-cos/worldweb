import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';

/**
 * Stylized low-poly prototype model for Eolka Rivel Strashur (3★ Fire Mage).
 * High-tied orange hair, dark cloak with red-gold trim, Mage Staff with emissive fire gem & orbiting wisps.
 */
export function EolkaModel() {
  const wispsRef = useRef<THREE.Group>(null);
  const gemRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (wispsRef.current) {
      wispsRef.current.rotation.y = t * 2.1;
      wispsRef.current.position.y = 1.98 + Math.sin(t * 3.0) * 0.06;
    }
    if (gemRef.current) {
      gemRef.current.rotation.y = t * 1.6;
    }
  });

  return (
    <group scale={1.15}>
      {/* Boots */}
      <mesh position={[-0.14, 0.14, 0]} castShadow>
        <boxGeometry args={[0.16, 0.28, 0.22]} />
        <meshStandardMaterial color="#251C22" roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0.14, 0.14, 0]} castShadow>
        <boxGeometry args={[0.16, 0.28, 0.22]} />
        <meshStandardMaterial color="#251C22" roughness={0.8} flatShading />
      </mesh>

      {/* Dark Noble Mage Dress / Cloak with Red & Gold Trim */}
      <mesh position={[0, 0.68, 0]} castShadow>
        <coneGeometry args={[0.42, 0.92, 7]} />
        <meshStandardMaterial color="#1D1A24" roughness={0.78} flatShading />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <torusGeometry args={[0.36, 0.04, 5, 10]} />
        <meshStandardMaterial color="#C81E1E" roughness={0.6} flatShading />
      </mesh>
      <mesh position={[0, 0.92, 0.04]} castShadow>
        <boxGeometry args={[0.46, 0.44, 0.28]} />
        <meshStandardMaterial color="#221E2A" roughness={0.76} flatShading />
      </mesh>
      {/* Crimson & Gold Collar Mantle */}
      <mesh position={[0, 1.12, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.36, 0.16, 7]} />
        <meshStandardMaterial color="#B91C1C" roughness={0.68} flatShading />
      </mesh>
      <mesh position={[0, 1.06, 0.16]}>
        <boxGeometry args={[0.18, 0.08, 0.08]} />
        <meshStandardMaterial color="#F59E0B" roughness={0.4} metalness={0.5} />
      </mesh>

      {/* Head & High-Tied Orange Hair */}
      <mesh position={[0, 1.38, 0]} castShadow>
        <dodecahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial color="#FBE5D6" roughness={0.7} flatShading />
      </mesh>
      {/* Hair Crown */}
      <mesh position={[0, 1.46, -0.02]} castShadow>
        <dodecahedronGeometry args={[0.25, 0]} />
        <meshStandardMaterial color="#F97316" roughness={0.7} flatShading />
      </mesh>
      {/* High Ponytail */}
      <mesh position={[0, 1.56, -0.24]} rotation={[0.55, 0, 0]} castShadow>
        <coneGeometry args={[0.16, 0.48, 6]} />
        <meshStandardMaterial color="#EA580C" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0, 1.62, -0.14]}>
        <torusGeometry args={[0.08, 0.025, 5, 8]} />
        <meshStandardMaterial color="#FBBF24" roughness={0.4} metalness={0.5} />
      </mesh>

      {/* Mage Staff + Emissive Fire Gem + 3 Orbiting Fire Wisps */}
      <group position={[0.42, 0, 0.14]}>
        <mesh position={[0, 0.98, 0]} castShadow>
          <cylinderGeometry args={[0.035, 0.045, 1.9, 6]} />
          <meshStandardMaterial color="#5C3D28" roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0, 1.88, 0]}>
          <torusGeometry args={[0.14, 0.03, 5, 10]} />
          <meshStandardMaterial color="#F59E0B" roughness={0.35} metalness={0.6} />
        </mesh>
        <mesh ref={gemRef} position={[0, 1.96, 0]}>
          <octahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial
            color="#FED7AA"
            emissive="#F97316"
            emissiveIntensity={2.6}
            roughness={0.2}
            flatShading
          />
        </mesh>
        <group ref={wispsRef} position={[0, 1.98, 0]}>
          {[0, 1, 2].map((idx) => {
            const a = (idx / 3) * Math.PI * 2;
            return (
              <mesh key={idx} position={[Math.cos(a) * 0.28, (idx - 1) * 0.06, Math.sin(a) * 0.28]}>
                <octahedronGeometry args={[0.055, 0]} />
                <meshStandardMaterial
                  color="#FEF08A"
                  emissive="#FB923C"
                  emissiveIntensity={3.0}
                />
              </mesh>
            );
          })}
        </group>
      </group>
    </group>
  );
}
