import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';

interface LobbyCreaturesProps {
  lampStrength: number;
}

interface FairySpec {
  radiusX: number;
  radiusZ: number;
  baseY: number;
  speed: number;
  phase: number;
  wobbleR: number;
  wobbleY: number;
  isIceBlue: boolean;
  scale: number;
}

/**
 * 18 graceful Fairy Spirits gliding on silky multi-harmonic curves over the
 * 2.5x Winter Lobby castle, frozen fountain, and icy lake.
 * (All reindeer removed per Phase 2.5 spec.)
 */
const FAIRY_SPECS: FairySpec[] = Array.from({ length: 18 }, (_, i) => ({
  radiusX: 8.5 + (i % 6) * 2.8,
  radiusZ: 9.2 + ((i + 2) % 6) * 2.6,
  baseY: 4.5 + (i % 5) * 2.4,
  speed: (i % 2 === 0 ? 1 : -1) * (0.22 + (i % 5) * 0.045),
  phase: (i / 18) * Math.PI * 2,
  wobbleR: 1.6 + (i % 3) * 0.7,
  wobbleY: 1.1 + (i % 4) * 0.35,
  isIceBlue: i % 2 === 0,
  scale: 1.15 + (i % 3) * 0.2,
}));

function FairySpirit({ spec, lampStrength }: { spec: FairySpec; lampStrength: number }) {
  const rootRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const angle = spec.phase + t * spec.speed;
    const radialDrift = Math.sin(t * 0.72 + spec.phase) * spec.wobbleR;
    const rx = spec.radiusX + radialDrift;
    const rz = spec.radiusZ - radialDrift * 0.6;

    const x = Math.cos(angle) * rx;
    const z = Math.sin(angle) * rz;
    const y =
      spec.baseY +
      Math.sin(t * 1.15 + spec.phase * 1.3) * spec.wobbleY +
      Math.cos(t * 0.65 + spec.phase) * 0.45;

    // Smooth tangent alignment along flight path
    const dx = -Math.sin(angle) * rx * spec.speed;
    const dz = Math.cos(angle) * rz * spec.speed;

    if (rootRef.current) {
      rootRef.current.position.set(x, y, z);
      rootRef.current.rotation.y = Math.atan2(dx, dz);
      rootRef.current.rotation.x = Math.cos(t * 1.15 + spec.phase * 1.3) * 0.14;
    }

    const flap = Math.sin(t * 12.5 + spec.phase * 3) * 0.62;
    if (leftWingRef.current) {
      leftWingRef.current.rotation.y = 0.42 + flap;
    }
    if (rightWingRef.current) {
      rightWingRef.current.rotation.y = -0.42 - flap;
    }
  });

  const coreColor = spec.isIceBlue ? '#A8F0FF' : '#FFE694';
  const emissiveColor = spec.isIceBlue ? '#56D8FF' : '#FFBF47';
  const wingColor = spec.isIceBlue ? '#DEF8FF' : '#FFF6D4';
  const glowIntensity = 0.95 + lampStrength * 2.2;

  return (
    <group ref={rootRef} scale={spec.scale}>
      <mesh>
        <octahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial
          color={coreColor}
          emissive={emissiveColor}
          emissiveIntensity={glowIntensity}
          roughness={0.2}
          flatShading
        />
      </mesh>
      <mesh ref={leftWingRef} position={[-0.22, 0.06, 0]}>
        <planeGeometry args={[0.42, 0.26]} />
        <meshStandardMaterial
          color={wingColor}
          emissive={emissiveColor}
          emissiveIntensity={glowIntensity * 0.55}
          transparent
          opacity={0.78}
          side={2}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={rightWingRef} position={[0.22, 0.06, 0]}>
        <planeGeometry args={[0.42, 0.26]} />
        <meshStandardMaterial
          color={wingColor}
          emissive={emissiveColor}
          emissiveIntensity={glowIntensity * 0.55}
          transparent
          opacity={0.78}
          side={2}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export function LobbyCreatures({ lampStrength }: LobbyCreaturesProps) {
  return (
    <group>
      {FAIRY_SPECS.map((spec, idx) => (
        <FairySpirit key={idx} spec={spec} lampStrength={lampStrength} />
      ))}
    </group>
  );
}
