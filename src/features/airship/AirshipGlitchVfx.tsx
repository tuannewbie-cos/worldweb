import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import type { AirshipTierId } from './types';

interface AirshipGlitchVfxProps {
  active: boolean;
  tier: AirshipTierId;
}

const CUBE_OFFSETS: ReadonlyArray<[number, number, number]> = [
  [1.9, 1.2, 1.4],
  [-2.1, 0.8, -1.2],
  [1.4, -0.7, -2.0],
  [-1.6, 1.5, 1.8],
  [0.2, 2.0, -0.6],
  [-0.9, -0.8, 1.6],
];

/**
 * Yulnet Sid's purple-cyan emissive lightning & 3D pixel glitch cubes around a disrupted airship.
 * Uses pure emissive geometry with zero extra pointLights for steady FPS.
 */
export function AirshipGlitchVfx({ active, tier }: AirshipGlitchVfxProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const cubesRef = useRef<Array<THREE.Mesh | null>>([]);

  useFrame((state) => {
    if (!active || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    const step = Math.floor(t * 14);

    if (ringRef.current) {
      ringRef.current.rotation.z = t * 4.5;
      ringRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 9) * 0.35;
      ringRef.current.visible = step % 5 !== 0;
    }

    cubesRef.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const [bx, by, bz] = CUBE_OFFSETS[idx];
      const jitter = Math.sin(step * 1.9 + idx * 2.7);
      mesh.position.set(
        bx + jitter * 0.45,
        by + Math.cos(step * 2.3 + idx) * 0.35,
        bz + Math.sin(step * 1.4 - idx) * 0.45,
      );
      mesh.visible = (step + idx) % 3 !== 0;
    });
  });

  if (!active) return null;

  const scale = tier === 3 ? 1.85 : tier === 2 ? 1.35 : 0.95;

  return (
    <group ref={groupRef} scale={scale}>
      {/* Crackling Purple-Cyan Wireframe Ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.5, 0.08, 6, 16]} />
        <meshStandardMaterial
          color="#67E8F9"
          emissive="#22D3EE"
          emissiveIntensity={2.6}
          wireframe
        />
      </mesh>

      {/* Jagged Lightning Bolts */}
      {[0, 1, 2].map((idx) => {
        const ang = (idx / 3) * Math.PI * 2;
        return (
          <mesh
            key={idx}
            position={[Math.cos(ang) * 2.0, 0.4, Math.sin(ang) * 2.0]}
            rotation={[0.35, ang, 0.42]}
          >
            <boxGeometry args={[0.14, 2.8, 0.14]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#E879F9' : '#38BDF8'}
              emissive={idx % 2 === 0 ? '#A855F7' : '#22D3EE'}
              emissiveIntensity={3.0}
            />
          </mesh>
        );
      })}

      {/* Flickering 3D Glitch Cubes */}
      {CUBE_OFFSETS.map((pos, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            cubesRef.current[idx] = el;
          }}
          position={pos}
        >
          <boxGeometry args={[0.42, 0.42, 0.42]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#22D3EE' : '#C084FC'}
            emissive={idx % 2 === 0 ? '#06B6D4' : '#9333EA'}
            emissiveIntensity={2.8}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}
