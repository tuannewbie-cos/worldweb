import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';

interface LobbyCreaturesProps {
  lampStrength: number;
}

interface ReindeerOrbit {
  radiusX: number;
  radiusZ: number;
  baseY: number;
  speed: number;
  phase: number;
  bobAmp: number;
  scale: number;
  direction: 1 | -1;
}

const REINDEER_ORBITS: ReindeerOrbit[] = [
  { radiusX: 11.4, radiusZ: 10.6, baseY: 7.4, speed: 0.24, phase: 0.2, bobAmp: 0.6, scale: 0.92, direction: 1 },
  { radiusX: 12.6, radiusZ: 11.8, baseY: 8.6, speed: 0.21, phase: 1.55, bobAmp: 0.55, scale: 0.86, direction: 1 },
  { radiusX: 9.8, radiusZ: 10.9, baseY: 6.5, speed: 0.27, phase: 2.9, bobAmp: 0.45, scale: 0.84, direction: -1 },
  { radiusX: 13.1, radiusZ: 12.2, baseY: 9.2, speed: 0.19, phase: 4.15, bobAmp: 0.65, scale: 0.9, direction: 1 },
  { radiusX: 10.4, radiusZ: 9.5, baseY: 7.9, speed: 0.25, phase: 5.35, bobAmp: 0.5, scale: 0.82, direction: -1 },
];

interface FairySpec {
  radius: number;
  baseY: number;
  speed: number;
  phase: number;
  wobbleR: number;
  wobbleY: number;
  isIceBlue: boolean;
}

const FAIRY_SPECS: FairySpec[] = [
  { radius: 5.2, baseY: 4.1, speed: 0.48, phase: 0.1, wobbleR: 0.9, wobbleY: 0.65, isIceBlue: true },
  { radius: 6.4, baseY: 3.1, speed: -0.42, phase: 0.85, wobbleR: 1.1, wobbleY: 0.55, isIceBlue: false },
  { radius: 7.6, baseY: 2.4, speed: 0.36, phase: 1.6, wobbleR: 0.8, wobbleY: 0.48, isIceBlue: true },
  { radius: 4.8, baseY: 5.8, speed: 0.52, phase: 2.25, wobbleR: 0.7, wobbleY: 0.6, isIceBlue: false },
  { radius: 8.2, baseY: 2.7, speed: -0.34, phase: 2.95, wobbleR: 1.0, wobbleY: 0.52, isIceBlue: true },
  { radius: 6.0, baseY: 4.9, speed: 0.45, phase: 3.6, wobbleR: 0.85, wobbleY: 0.7, isIceBlue: false },
  { radius: 7.1, baseY: 3.6, speed: -0.39, phase: 4.25, wobbleR: 0.95, wobbleY: 0.58, isIceBlue: true },
  { radius: 4.4, baseY: 6.4, speed: 0.5, phase: 4.9, wobbleR: 0.65, wobbleY: 0.5, isIceBlue: false },
  { radius: 8.6, baseY: 2.2, speed: 0.33, phase: 5.55, wobbleR: 0.9, wobbleY: 0.42, isIceBlue: true },
  { radius: 5.7, baseY: 5.3, speed: -0.46, phase: 6.0, wobbleR: 0.75, wobbleY: 0.62, isIceBlue: false },
];

function FlyingReindeer({ orbit, lampStrength }: { orbit: ReindeerOrbit; lampStrength: number }) {
  const rootRef = useRef<THREE.Group>(null);
  const frontLegsRef = useRef<THREE.Group>(null);
  const backLegsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const angle = orbit.phase + t * orbit.speed * orbit.direction;
    const x = Math.cos(angle) * orbit.radiusX;
    const z = Math.sin(angle) * orbit.radiusZ;
    const y = orbit.baseY + Math.sin(t * 1.45 + orbit.phase) * orbit.bobAmp;

    // Tangent vector for smooth heading alignment
    const dx = -Math.sin(angle) * orbit.radiusX * orbit.direction;
    const dz = Math.cos(angle) * orbit.radiusZ * orbit.direction;

    if (rootRef.current) {
      rootRef.current.position.set(x, y, z);
      rootRef.current.rotation.y = Math.atan2(dx, dz);
      rootRef.current.rotation.z = -0.14 * orbit.direction;
      rootRef.current.rotation.x = Math.cos(t * 1.45 + orbit.phase) * 0.08;
    }

    const stride = Math.sin(t * 5.2 + orbit.phase);
    if (frontLegsRef.current) {
      frontLegsRef.current.rotation.x = stride * 0.45 - 0.25;
    }
    if (backLegsRef.current) {
      backLegsRef.current.rotation.x = -stride * 0.45 + 0.25;
    }
  });

  const bellGlow = 0.4 + lampStrength * 1.8;

  return (
    <group ref={rootRef} scale={orbit.scale}>
      {/* Sleek warm-brown body */}
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[0.42, 0.38, 1.05]} />
        <meshStandardMaterial color="#8E5B3A" roughness={0.82} flatShading />
      </mesh>
      {/* Festive Noel red & gold harness / scarf */}
      <mesh position={[0, 0.03, 0.34]}>
        <boxGeometry args={[0.47, 0.41, 0.22]} />
        <meshStandardMaterial color="#C83E3B" roughness={0.75} flatShading />
      </mesh>
      <mesh position={[0, 0.02, 0.05]}>
        <boxGeometry args={[0.45, 0.39, 0.14]} />
        <meshStandardMaterial color="#EAB34B" roughness={0.6} flatShading />
      </mesh>
      {/* Flowing red scarf tail */}
      <mesh position={[0.16, 0.1, -0.05]} rotation={[0.2, 0.18, -0.15]}>
        <boxGeometry args={[0.08, 0.07, 0.45]} />
        <meshStandardMaterial color="#D64541" roughness={0.78} flatShading />
      </mesh>
      {/* Golden neck bell */}
      <mesh position={[0, -0.16, 0.46]}>
        <octahedronGeometry args={[0.075, 0]} />
        <meshStandardMaterial
          color="#FFE37A"
          emissive="#FFB938"
          emissiveIntensity={bellGlow}
          roughness={0.35}
        />
      </mesh>

      {/* Neck & Head */}
      <mesh position={[0, 0.34, 0.48]} rotation={[0.35, 0, 0]} castShadow>
        <boxGeometry args={[0.24, 0.48, 0.26]} />
        <meshStandardMaterial color="#9A6542" roughness={0.82} flatShading />
      </mesh>
      <mesh position={[0, 0.58, 0.68]} castShadow>
        <boxGeometry args={[0.26, 0.24, 0.44]} />
        <meshStandardMaterial color="#9A6542" roughness={0.82} flatShading />
      </mesh>
      {/* Warm glowing Rudolph-style festive nose */}
      <mesh position={[0, 0.56, 0.92]}>
        <octahedronGeometry args={[0.06, 0]} />
        <meshStandardMaterial
          color="#FF6B6B"
          emissive="#FF5252"
          emissiveIntensity={0.45 + lampStrength * 1.9}
          roughness={0.35}
        />
      </mesh>

      {/* Branched Low-Poly Antlers */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.11, 0.74, 0.58]} rotation={[0.15, 0, side * 0.32]}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.025, 0.035, 0.42, 4]} />
            <meshStandardMaterial color="#D6BE9B" roughness={0.8} flatShading />
          </mesh>
          <mesh position={[side * 0.1, 0.28, 0.06]} rotation={[0.3, 0, side * 0.55]}>
            <cylinderGeometry args={[0.018, 0.024, 0.24, 4]} />
            <meshStandardMaterial color="#D6BE9B" roughness={0.8} flatShading />
          </mesh>
          <mesh position={[side * 0.08, 0.14, -0.05]} rotation={[-0.35, 0, side * 0.45]}>
            <cylinderGeometry args={[0.016, 0.022, 0.18, 4]} />
            <meshStandardMaterial color="#D6BE9B" roughness={0.8} flatShading />
          </mesh>
        </group>
      ))}

      {/* Short white tail */}
      <mesh position={[0, 0.14, -0.56]} rotation={[-0.4, 0, 0]}>
        <boxGeometry args={[0.12, 0.16, 0.16]} />
        <meshStandardMaterial color="#F2EDE4" roughness={0.85} flatShading />
      </mesh>

      {/* Animated Front & Back Legs */}
      <group ref={frontLegsRef} position={[0, -0.18, 0.36]}>
        {[-0.12, 0.12].map((lx, idx) => (
          <mesh key={idx} position={[lx, -0.22, 0]}>
            <boxGeometry args={[0.09, 0.46, 0.1]} />
            <meshStandardMaterial color="#75492D" roughness={0.86} flatShading />
          </mesh>
        ))}
      </group>
      <group ref={backLegsRef} position={[0, -0.18, -0.36]}>
        {[-0.12, 0.12].map((lx, idx) => (
          <mesh key={idx} position={[lx, -0.22, 0]}>
            <boxGeometry args={[0.09, 0.46, 0.1]} />
            <meshStandardMaterial color="#75492D" roughness={0.86} flatShading />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function FairySpirit({ spec, lampStrength }: { spec: FairySpec; lampStrength: number }) {
  const rootRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const angle = spec.phase + t * spec.speed;
    const r = spec.radius + Math.sin(t * 1.1 + spec.phase) * spec.wobbleR;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    const y = spec.baseY + Math.sin(t * 1.85 + spec.phase * 1.4) * spec.wobbleY;

    if (rootRef.current) {
      rootRef.current.position.set(x, y, z);
      rootRef.current.rotation.y = -angle + (spec.speed > 0 ? 0 : Math.PI);
    }

    const flap = Math.sin(t * 14 + spec.phase * 3) * 0.65;
    if (leftWingRef.current) {
      leftWingRef.current.rotation.y = 0.45 + flap;
    }
    if (rightWingRef.current) {
      rightWingRef.current.rotation.y = -0.45 - flap;
    }
  });

  const coreColor = spec.isIceBlue ? '#9EEBFF' : '#FFE38A';
  const emissiveColor = spec.isIceBlue ? '#56D8FF' : '#FFBF47';
  const wingColor = spec.isIceBlue ? '#D9F7FF' : '#FFF4CC';
  const glowIntensity = 0.9 + lampStrength * 2.1;

  return (
    <group ref={rootRef}>
      {/* Glowing spirit orb core */}
      <mesh>
        <octahedronGeometry args={[0.13, 0]} />
        <meshStandardMaterial
          color={coreColor}
          emissive={emissiveColor}
          emissiveIntensity={glowIntensity}
          roughness={0.2}
          flatShading
        />
      </mesh>
      {/* Left thin flapping wing */}
      <mesh ref={leftWingRef} position={[-0.14, 0.04, 0]}>
        <planeGeometry args={[0.26, 0.16]} />
        <meshStandardMaterial
          color={wingColor}
          emissive={emissiveColor}
          emissiveIntensity={glowIntensity * 0.5}
          transparent
          opacity={0.78}
          side={2}
          depthWrite={false}
        />
      </mesh>
      {/* Right thin flapping wing */}
      <mesh ref={rightWingRef} position={[0.14, 0.04, 0]}>
        <planeGeometry args={[0.26, 0.16]} />
        <meshStandardMaterial
          color={wingColor}
          emissive={emissiveColor}
          emissiveIntensity={glowIntensity * 0.5}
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
      {/* 5 Low-Poly Flying Reindeer orbiting smoothly around the Winter Lobby */}
      {REINDEER_ORBITS.map((orbit, idx) => (
        <FlyingReindeer key={idx} orbit={orbit} lampStrength={lampStrength} />
      ))}

      {/* 10 Glowing Fairy Spirits fluttering around the castle & icy lake */}
      {FAIRY_SPECS.map((spec, idx) => (
        <FairySpirit key={idx} spec={spec} lampStrength={lampStrength} />
      ))}
    </group>
  );
}
