import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';

const GLITCH_SLOTS: ReadonlyArray<[number, number, number]> = [
  [0.65, 1.45, 0.25],
  [-0.68, 1.15, -0.2],
  [0.52, 0.65, -0.45],
  [-0.55, 1.68, 0.35],
  [0.12, 1.92, -0.32],
  [-0.36, 0.75, 0.58],
];

/**
 * Stylized low-poly prototype model for Yulnet Sid (6★ System Anomaly / Lightning).
 * Black-purple-electric cyan coat with continuously flickering & shifting emissive glitch cubes.
 */
export function YulnetModel() {
  const cubesRef = useRef<Array<THREE.Mesh | null>>([]);
  const coreRingRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const step = Math.floor(t * 10);

    if (coreRingRef.current) {
      coreRingRef.current.rotation.z = t * 2.2;
      coreRingRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 3.5) * 0.28;
    }

    cubesRef.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const [bx, by, bz] = GLITCH_SLOTS[idx];
      const angle = t * 1.1 + idx * 1.05;
      const shift = Math.sin(step * 1.7 + idx * 2.3) * 0.14;
      mesh.position.set(
        bx * Math.cos(angle * 0.35) + shift,
        by + Math.sin(t * 3.2 + idx) * 0.12,
        bz + Math.cos(step * 1.3 + idx) * 0.12,
      );
      mesh.visible = (step + idx) % 4 !== 0;
    });
  });

  return (
    <group scale={1.2}>
      {/* Hovering Shadow Boots */}
      <mesh position={[-0.14, 0.22, 0]} castShadow>
        <boxGeometry args={[0.16, 0.38, 0.2]} />
        <meshStandardMaterial color="#120E1E" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0.14, 0.22, 0]} castShadow>
        <boxGeometry args={[0.16, 0.38, 0.2]} />
        <meshStandardMaterial color="#120E1E" roughness={0.7} flatShading />
      </mesh>

      {/* Dark Violet Trench Coat with Electric Cyan Accents */}
      <mesh position={[0, 0.78, 0]} castShadow>
        <coneGeometry args={[0.42, 0.96, 6]} />
        <meshStandardMaterial color="#151024" roughness={0.72} flatShading />
      </mesh>
      <mesh position={[0, 1.0, 0]} castShadow>
        <boxGeometry args={[0.5, 0.48, 0.3]} />
        <meshStandardMaterial color="#231642" roughness={0.68} flatShading />
      </mesh>
      <mesh position={[0, 0.98, 0.16]}>
        <boxGeometry args={[0.1, 0.42, 0.04]} />
        <meshStandardMaterial color="#67E8F9" emissive="#22D3EE" emissiveIntensity={2.6} />
      </mesh>

      {/* Head & Violet Hair */}
      <mesh position={[0, 1.44, 0]} castShadow>
        <dodecahedronGeometry args={[0.23, 0]} />
        <meshStandardMaterial color="#EEE2DC" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0, 1.52, -0.02]} castShadow>
        <dodecahedronGeometry args={[0.25, 0]} />
        <meshStandardMaterial color="#9333EA" roughness={0.65} flatShading />
      </mesh>

      {/* Wireframe Glitch Ring */}
      <mesh ref={coreRingRef} position={[0, 1.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.74, 0.03, 5, 14]} />
        <meshStandardMaterial
          color="#67E8F9"
          emissive="#A855F7"
          emissiveIntensity={2.6}
          wireframe
        />
      </mesh>

      {/* Shifting Emissive Pixel/Glitch Cubes */}
      {GLITCH_SLOTS.map((pos, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            cubesRef.current[idx] = el;
          }}
          position={pos}
        >
          <boxGeometry args={[0.14, 0.14, 0.14]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#22D3EE' : '#C084FC'}
            emissive={idx % 2 === 0 ? '#06B6D4' : '#9333EA'}
            emissiveIntensity={3.0}
          />
        </mesh>
      ))}
    </group>
  );
}
