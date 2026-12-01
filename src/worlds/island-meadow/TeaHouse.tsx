import { useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useWorldStore } from '@/store/useWorldStore';

interface TeaHouseProps {
  lampStrength: number;
}

interface SteamPuff {
  x: number;
  y: number;
  z: number;
  age: number;
  maxAge: number;
  driftX: number;
  driftZ: number;
}

export function TeaHouse({ lampStrength }: TeaHouseProps) {
  const steamGroupRef = useRef<THREE.Group>(null);
  const lanternRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const showToast = useWorldStore((s) => s.showToast);

  // Pool of 12 steam puffs reused cleanly with zero GC churn
  const puffsRef = useRef<SteamPuff[]>(
    Array.from({ length: 12 }, (_, idx) => ({
      x: 0,
      y: 0,
      z: 0,
      age: 99 + idx,
      maxAge: 2.2,
      driftX: 0,
      driftZ: 0,
    })),
  );
  const burstTimerRef = useRef(0);

  const triggerWarmSteam = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    burstTimerRef.current = 3.2;
    puffsRef.current.forEach((p, idx) => {
      const fromChimney = idx < 6;
      p.age = -idx * 0.16;
      p.maxAge = 2.0 + (idx % 3) * 0.35;
      p.x = fromChimney ? -0.78 : 0.85;
      p.y = fromChimney ? 2.45 : 0.65;
      p.z = fromChimney ? -0.35 : 1.55;
      p.driftX = ((idx % 3) - 1) * 0.14;
      p.driftZ = (((idx + 1) % 3) - 1) * 0.12;
    });
    showToast('Quán trà ấm áp', 'Làn khói trà thơm nhẹ bay lên từ ấm trà và ống khói gỗ.');
  };

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (lanternRef.current) {
      lanternRef.current.rotation.z = Math.sin(t * 1.9) * 0.08;
    }

    if (burstTimerRef.current > 0) {
      burstTimerRef.current = Math.max(0, burstTimerRef.current - delta);
    }

    if (!steamGroupRef.current) return;
    puffsRef.current.forEach((p, idx) => {
      const mesh = steamGroupRef.current?.children[idx] as THREE.Mesh | undefined;
      if (!mesh) return;

      p.age += delta;
      // Keep gentle ambient teapot steam occasionally even without click
      if (p.age > p.maxAge && idx >= 9 && burstTimerRef.current <= 0) {
        p.age = -0.3 * (idx - 9);
        p.maxAge = 2.4;
        p.x = 0.85;
        p.y = 0.65;
        p.z = 1.55;
        p.driftX = 0.05;
        p.driftZ = 0.04;
      }

      if (p.age < 0 || p.age > p.maxAge) {
        mesh.visible = false;
        return;
      }

      const progress = p.age / p.maxAge;
      mesh.visible = true;
      mesh.position.set(
        p.x + p.driftX * progress * 1.4 + Math.sin(t * 2 + idx) * 0.05,
        p.y + progress * 1.35,
        p.z + p.driftZ * progress * 1.4,
      );
      const scale = (0.08 + progress * 0.22) * (1 - progress * 0.35);
      mesh.scale.setScalar(scale);
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.opacity = Math.sin(progress * Math.PI) * 0.68;
    });
  });

  const windowEmissive = 0.08 + lampStrength * 1.9;

  return (
    <group
      position={[-2.35, 0.96, -1.75]}
      rotation={[0, 0.56, 0]}
      onClick={triggerWarmSteam}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Stone base plinth */}
      <mesh castShadow receiveShadow position={[0, 0.12, 0.15]}>
        <boxGeometry args={[2.8, 0.24, 2.5]} />
        <meshStandardMaterial color="#9E9384" roughness={0.92} flatShading />
      </mesh>

      {/* Wooden veranda deck */}
      <mesh castShadow receiveShadow position={[0, 0.26, 0.32]}>
        <boxGeometry args={[2.95, 0.1, 2.75]} />
        <meshStandardMaterial color="#C69565" roughness={0.85} flatShading />
      </mesh>

      {/* Main cream plaster walls */}
      <mesh castShadow receiveShadow position={[0, 1.0, -0.08]}>
        <boxGeometry args={[2.25, 1.42, 1.85]} />
        <meshStandardMaterial
          color={hovered ? '#FAF3E7' : '#F4EBDC'}
          roughness={0.85}
          flatShading
        />
      </mesh>

      {/* Timber corner beams */}
      {[
        [-1.12, 1.0, 0.84],
        [1.12, 1.0, 0.84],
        [-1.12, 1.0, -0.98],
        [1.12, 1.0, -0.98],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} castShadow position={[x, y, z]}>
          <boxGeometry args={[0.14, 1.46, 0.14]} />
          <meshStandardMaterial color="#6D4D37" roughness={0.85} flatShading />
        </mesh>
      ))}

      {/* Glowing Shoji sliding door & side windows */}
      <mesh position={[0, 0.92, 0.86]}>
        <boxGeometry args={[1.05, 1.08, 0.05]} />
        <meshStandardMaterial
          color="#FFF2D6"
          emissive="#FFB854"
          emissiveIntensity={windowEmissive}
          roughness={0.5}
        />
      </mesh>
      {/* Window wooden mullions */}
      <mesh position={[0, 0.92, 0.89]}>
        <boxGeometry args={[0.05, 1.1, 0.04]} />
        <meshStandardMaterial color="#6D4D37" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.92, 0.89]}>
        <boxGeometry args={[1.08, 0.05, 0.04]} />
        <meshStandardMaterial color="#6D4D37" roughness={0.85} />
      </mesh>

      {/* Side warm window */}
      <mesh position={[1.14, 1.04, -0.05]}>
        <boxGeometry args={[0.05, 0.62, 0.78]} />
        <meshStandardMaterial
          color="#FFF2D6"
          emissive="#FFB854"
          emissiveIntensity={windowEmissive}
          roughness={0.5}
        />
      </mesh>

      {/* Curved terracotta low-poly roof */}
      <mesh castShadow receiveShadow position={[0, 2.02, 0.02]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[2.32, 1.08, 4]} />
        <meshStandardMaterial color="#C87053" roughness={0.82} flatShading />
      </mesh>
      {/* Roof ridge cap */}
      <mesh castShadow position={[0, 2.54, 0.02]}>
        <boxGeometry args={[0.42, 0.12, 0.42]} />
        <meshStandardMaterial color="#8F4C38" roughness={0.85} flatShading />
      </mesh>

      {/* Small cozy chimney */}
      <mesh castShadow position={[-0.78, 2.15, -0.35]}>
        <boxGeometry args={[0.3, 0.62, 0.3]} />
        <meshStandardMaterial color="#9E897A" roughness={0.9} flatShading />
      </mesh>

      {/* Eaves hanging paper lantern */}
      <group position={[0.92, 1.56, 1.04]}>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.25, 4]} />
          <meshStandardMaterial color="#5A3F2D" />
        </mesh>
        <mesh ref={lanternRef} castShadow>
          <dodecahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial
            color="#FFF0D4"
            emissive="#FFAD46"
            emissiveIntensity={0.15 + lampStrength * 2.4}
            roughness={0.45}
            flatShading
          />
        </mesh>
      </group>

      {/* Warm indoor & veranda light spill at Dusk / Night */}
      {lampStrength > 0.08 && (
        <pointLight
          position={[0.4, 1.25, 1.45]}
          color="#FFB65C"
          intensity={lampStrength * 3.4}
          distance={7.5}
          decay={2}
        />
      )}

      {/* Outdoor wooden tea table & two stools */}
      <group position={[0.85, 0.31, 1.55]}>
        {/* Table top */}
        <mesh castShadow receiveShadow position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.44, 0.42, 0.06, 7]} />
          <meshStandardMaterial color="#B88356" roughness={0.84} flatShading />
        </mesh>
        {/* Table pedestal */}
        <mesh castShadow position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.11, 0.16, 0.28, 6]} />
          <meshStandardMaterial color="#8A5F3D" roughness={0.88} flatShading />
        </mesh>
        {/* Miniature ceramic teapot & cups */}
        <mesh castShadow position={[0, 0.38, 0]}>
          <dodecahedronGeometry args={[0.1, 0]} />
          <meshStandardMaterial color="#E6DDD0" roughness={0.45} flatShading />
        </mesh>
        <mesh castShadow position={[0.2, 0.35, 0.1]}>
          <cylinderGeometry args={[0.045, 0.035, 0.06, 6]} />
          <meshStandardMaterial color="#8DB8A0" roughness={0.45} flatShading />
        </mesh>
        <mesh castShadow position={[-0.18, 0.35, -0.08]}>
          <cylinderGeometry args={[0.045, 0.035, 0.06, 6]} />
          <meshStandardMaterial color="#E7B3A4" roughness={0.45} flatShading />
        </mesh>

        {/* Two outdoor wooden stools */}
        {[
          [-0.64, 0.15, 0.18],
          [0.64, 0.15, -0.18],
        ].map(([sx, sy, sz], idx) => (
          <mesh key={idx} castShadow receiveShadow position={[sx, sy, sz]}>
            <cylinderGeometry args={[0.17, 0.15, 0.26, 6]} />
            <meshStandardMaterial color="#A8744B" roughness={0.88} flatShading />
          </mesh>
        ))}
      </group>

      {/* Rising steam puffs from teapot & chimney */}
      <group ref={steamGroupRef}>
        {puffsRef.current.map((_, idx) => (
          <mesh key={idx} visible={false}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color="#FFF9F0"
              transparent
              opacity={0.6}
              roughness={0.9}
              depthWrite={false}
              flatShading
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
