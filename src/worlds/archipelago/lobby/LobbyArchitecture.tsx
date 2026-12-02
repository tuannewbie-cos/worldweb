import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';

interface LobbyArchitectureProps {
  lampStrength: number;
}

function GuildCottage({
  position,
  rotationY,
  scale = 1,
  windowGlow,
}: {
  position: [number, number, number];
  rotationY: number;
  scale?: number;
  windowGlow: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 2.5, 3.0]} />
        <meshStandardMaterial color="#EFE4D2" roughness={0.86} flatShading />
      </mesh>
      <mesh position={[0, 1.25, 1.54]}>
        <boxGeometry args={[1.1, 1.15, 0.08]} />
        <meshStandardMaterial
          color="#FFF2CC"
          emissive="#FFB347"
          emissiveIntensity={windowGlow}
          roughness={0.42}
        />
      </mesh>
      <mesh position={[1.84, 1.28, 0]}>
        <boxGeometry args={[0.08, 0.95, 1.1]} />
        <meshStandardMaterial
          color="#FFF2CC"
          emissive="#FFB347"
          emissiveIntensity={windowGlow}
          roughness={0.42}
        />
      </mesh>
      <mesh position={[0, 3.2, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[3.2, 2.15, 4]} />
        <meshStandardMaterial color="#C88246" roughness={0.82} flatShading />
      </mesh>
      <mesh position={[0, 3.4, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[3.06, 2.02, 4]} />
        <meshStandardMaterial color="#F5F8FC" roughness={0.8} flatShading />
      </mesh>
      <mesh position={[-1.0, 3.65, -0.45]} castShadow>
        <boxGeometry args={[0.48, 1.15, 0.48]} />
        <meshStandardMaterial color="#8E7E70" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

function MooredSailboat({
  position,
  rotationY,
  phase,
  lanternGlow,
}: {
  position: [number, number, number];
  rotationY: number;
  phase: number;
  lanternGlow: number;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y = position[1] + Math.sin(t * 1.2 + phase) * 0.16;
    ref.current.rotation.z = Math.sin(t * 0.95 + phase) * 0.035;
    ref.current.rotation.x = Math.cos(t * 0.78 + phase) * 0.02;
  });

  return (
    <group ref={ref} position={position} rotation={[0, rotationY, 0]} scale={2.55}>
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.98, 0.48, 2.55]} />
        <meshStandardMaterial color="#6D4A31" roughness={0.86} flatShading />
      </mesh>
      <mesh position={[0, 0.25, 1.55]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <coneGeometry args={[0.6, 0.78, 4]} />
        <meshStandardMaterial color="#6D4A31" roughness={0.86} flatShading />
      </mesh>
      <mesh position={[0, 0.44, 0]} receiveShadow>
        <boxGeometry args={[0.9, 0.08, 2.4]} />
        <meshStandardMaterial color="#B58558" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 1.58, -0.15]} castShadow>
        <cylinderGeometry args={[0.05, 0.07, 2.45, 5]} />
        <meshStandardMaterial color="#593B26" roughness={0.88} flatShading />
      </mesh>
      <mesh position={[0, 1.64, -0.02]} rotation={[0.12, 0, 0]} castShadow>
        <boxGeometry args={[1.48, 1.35, 0.08]} />
        <meshStandardMaterial color="#F6F2EA" roughness={0.78} flatShading />
      </mesh>
      <mesh position={[0, 0.72, -1.16]}>
        <octahedronGeometry args={[0.13, 0]} />
        <meshStandardMaterial
          color="#FFF2CC"
          emissive="#FFAD46"
          emissiveIntensity={lanternGlow}
          roughness={0.4}
        />
      </mesh>
    </group>
  );
}

/**
 * Supporting 2x Lobby Town Square structures:
 * Clock Tower, Frozen Crystal Assembly Fountain, Guild Barracks/Cottages, and 4 Moored Sailboats.
 */
export function LobbyArchitecture({ lampStrength }: LobbyArchitectureProps) {
  const windowGlow = 0.28 + lampStrength * 2.15;
  const lanternGlow = 0.35 + lampStrength * 2.35;

  return (
    <group>
      {/* WINTER CLOCK TOWER on Northwest Plaza */}
      <group position={[-17.8, 2.2, -9.2]} rotation={[0, 0.42, 0]}>
        <mesh position={[0, 5.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 10.4, 3.4]} />
          <meshStandardMaterial color="#C8BCAD" roughness={0.88} flatShading />
        </mesh>
        {[1.74, -1.74].map((cz, idx) => (
          <group key={idx} position={[0, 8.4, cz]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[1.05, 1.05, 0.1, 12]} />
              <meshStandardMaterial
                color="#FFF8E2"
                emissive="#FFCF6B"
                emissiveIntensity={0.35 + lampStrength * 1.9}
                roughness={0.4}
              />
            </mesh>
            <mesh position={[0, 0.22, cz > 0 ? 0.07 : -0.07]}>
              <boxGeometry args={[0.1, 0.6, 0.05]} />
              <meshStandardMaterial color="#3E3125" />
            </mesh>
            <mesh position={[0.24, 0, cz > 0 ? 0.07 : -0.07]}>
              <boxGeometry args={[0.52, 0.09, 0.05]} />
              <meshStandardMaterial color="#3E3125" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 12.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.9, 3.8, 4]} />
          <meshStandardMaterial color="#C88246" roughness={0.82} flatShading />
        </mesh>
        <mesh position={[0, 12.38, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.72, 3.52, 4]} />
          <meshStandardMaterial color="#F7FAFD" roughness={0.78} flatShading />
        </mesh>
      </group>

      {/* CENTRAL FROZEN FOUNTAIN ASSEMBLY PLAZA */}
      <group position={[0, 2.22, 13.8]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[3.4, 3.7, 0.9, 8]} />
          <meshStandardMaterial color="#BEB6AA" roughness={0.88} flatShading />
        </mesh>
        <mesh position={[0, 0.84, 0]} receiveShadow>
          <cylinderGeometry args={[2.9, 2.9, 0.16, 8]} />
          <meshStandardMaterial
            color="#8CE2F2"
            emissive="#2B8EA6"
            emissiveIntensity={0.22 + lampStrength * 0.7}
            roughness={0.22}
            flatShading
          />
        </mesh>
        <mesh position={[0, 1.95, 0]} castShadow>
          <cylinderGeometry args={[0.48, 0.9, 2.1, 6]} />
          <meshStandardMaterial color="#D5D0C7" roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 3.35, 0]}>
          <octahedronGeometry args={[0.75, 0]} />
          <meshStandardMaterial
            color="#C9F5FF"
            emissive="#64DBFF"
            emissiveIntensity={0.35 + lampStrength * 1.5}
            roughness={0.25}
            flatShading
          />
        </mesh>
        {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((ang, idx) => (
          <group
            key={idx}
            position={[Math.sin(ang) * 4.8, 0.3, Math.cos(ang) * 4.8]}
            rotation={[0, ang + Math.PI, 0]}
          >
            <mesh position={[0, 0.25, 0]} castShadow>
              <boxGeometry args={[1.8, 0.14, 0.6]} />
              <meshStandardMaterial color="#9E6E47" roughness={0.86} flatShading />
            </mesh>
            <mesh position={[0, 0.62, -0.25]} castShadow>
              <boxGeometry args={[1.8, 0.45, 0.12]} />
              <meshStandardMaterial color="#875C3B" roughness={0.86} flatShading />
            </mesh>
          </group>
        ))}
      </group>

      {/* 4 Guild Barracks & Cozy Snow-Roofed Cottages along North/East Plaza */}
      <GuildCottage position={[17.8, 2.2, -9.2]} rotationY={-2.35} scale={1.15} windowGlow={windowGlow} />
      <GuildCottage position={[-12.5, 2.2, -18.8]} rotationY={2.75} scale={1.1} windowGlow={windowGlow} />
      <GuildCottage position={[12.5, 2.2, -18.8]} rotationY={-2.75} scale={1.1} windowGlow={windowGlow} />
      <GuildCottage position={[0, 2.2, -21.8]} rotationY={Math.PI} scale={1.18} windowGlow={windowGlow} />

      {/* 4 Moored Sailing Ships in the Wide Turquoise Lake Ring */}
      <MooredSailboat position={[-36.5, 0.58, 12.2]} rotationY={0.48} phase={0.3} lanternGlow={lanternGlow} />
      <MooredSailboat position={[36.8, 0.58, -11.4]} rotationY={-2.55} phase={2.1} lanternGlow={lanternGlow} />
      <MooredSailboat position={[-10.2, 0.58, -37.2]} rotationY={1.45} phase={3.8} lanternGlow={lanternGlow} />
      <MooredSailboat position={[10.8, 0.58, 37.0]} rotationY={-1.65} phase={5.2} lanternGlow={lanternGlow} />
    </group>
  );
}
