import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { SMALL_ISLAND_WALL_RADIUS } from './config';

interface IslandGlitchOverlayProps {
  active: boolean;
}

const ARC_ANGLES = [0, 0.78, 1.57, 2.35, 3.14, 3.92, 4.71, 5.5];

/**
 * 3D System Glitch overlay wrapping a Player Island when targeted by Yulnet Sid:
 * flashing emissive cyan/magenta wireframe rings, crackling wall lightning bolts,
 * and floating digital glitch blocks. Zero extra pointLights.
 */
export function IslandGlitchOverlay({ active }: IslandGlitchOverlayProps) {
  const outerWireRef = useRef<THREE.Mesh>(null);
  const innerWireRef = useRef<THREE.Mesh>(null);
  const arcsRef = useRef<Array<THREE.Mesh | null>>([]);
  const blocksRef = useRef<Array<THREE.Mesh | null>>([]);

  useFrame((state) => {
    if (!active) return;
    const t = state.clock.elapsedTime;
    const step = Math.floor(t * 12);

    if (outerWireRef.current) {
      outerWireRef.current.rotation.y = t * 0.85;
      outerWireRef.current.visible = step % 7 !== 0;
    }
    if (innerWireRef.current) {
      innerWireRef.current.rotation.y = -t * 1.4;
      innerWireRef.current.position.y = 4.2 + Math.sin(t * 6) * 0.55;
    }

    arcsRef.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.visible = (step + idx) % 3 !== 0;
      mesh.scale.y = 0.7 + ((step + idx * 3) % 4) * 0.24;
    });

    blocksRef.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const ang = (idx / 8) * Math.PI * 2 + t * 0.55;
      const rad = SMALL_ISLAND_WALL_RADIUS + 0.8 + Math.sin(step + idx) * 1.1;
      mesh.position.set(
        Math.cos(ang) * rad,
        3.2 + (idx % 3) * 2.2 + Math.cos(t * 7 + idx) * 0.5,
        Math.sin(ang) * rad,
      );
      mesh.visible = (step + idx * 2) % 4 !== 0;
    });
  });

  if (!active) return null;

  const r = SMALL_ISLAND_WALL_RADIUS + 0.45;

  return (
    <group>
      {/* Cyan & Magenta Wireframe System Error Cage */}
      <mesh ref={outerWireRef} position={[0, 4.6, 0]}>
        <cylinderGeometry args={[r, r + 0.6, 6.2, 16, 2, true]} />
        <meshStandardMaterial
          color="#22D3EE"
          emissive="#06B6D4"
          emissiveIntensity={2.4}
          wireframe
          transparent
          opacity={0.78}
        />
      </mesh>
      <mesh ref={innerWireRef} position={[0, 4.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[r - 0.3, 0.14, 6, 24]} />
        <meshStandardMaterial
          color="#F472B6"
          emissive="#EC4899"
          emissiveIntensity={2.8}
          wireframe
        />
      </mesh>

      {/* Crackling Lightning Arcs around Floor-1 Wall */}
      {ARC_ANGLES.map((ang, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            arcsRef.current[idx] = el;
          }}
          position={[Math.cos(ang) * (r - 0.15), 3.6, Math.sin(ang) * (r - 0.15)]}
          rotation={[0.18 * (idx % 2 === 0 ? 1 : -1), -ang, 0.26]}
        >
          <boxGeometry args={[0.22, 4.2, 0.22]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#67E8F9' : '#E879F9'}
            emissive={idx % 2 === 0 ? '#22D3EE' : '#A855F7'}
            emissiveIntensity={3.2}
          />
        </mesh>
      ))}

      {/* Orbiting Digital Glitch Blocks */}
      {ARC_ANGLES.map((_, idx) => (
        <mesh
          key={`blk-${idx}`}
          ref={(el) => {
            blocksRef.current[idx] = el;
          }}
        >
          <boxGeometry args={[1.1, 0.42, 0.9]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#22D3EE' : '#EC4899'}
            emissive={idx % 2 === 0 ? '#06B6D4' : '#DB2777'}
            emissiveIntensity={2.6}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}
