import { useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import type * as THREE from 'three';
import { useWorldStore } from '@/store/useWorldStore';

interface LobbyArchitectureProps {
  lampStrength: number;
}

interface CozyCottageProps {
  position: [number, number, number];
  rotationY: number;
  scale?: number;
  windowGlow: number;
}

function CozyCottage({ position, rotationY, scale = 1, windowGlow }: CozyCottageProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Timber & cream stone cottage body */}
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.45, 0.96, 1.25]} />
        <meshStandardMaterial color="#EFE4D2" roughness={0.86} flatShading />
      </mesh>
      {/* Dark timber corner posts */}
      {[
        [-0.7, 0.48, 0.6],
        [0.7, 0.48, 0.6],
        [-0.7, 0.48, -0.6],
        [0.7, 0.48, -0.6],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]} castShadow>
          <boxGeometry args={[0.1, 0.98, 0.1]} />
          <meshStandardMaterial color="#6D4B34" roughness={0.88} flatShading />
        </mesh>
      ))}
      {/* Warm glowing windows */}
      <mesh position={[0, 0.46, 0.64]}>
        <boxGeometry args={[0.42, 0.44, 0.04]} />
        <meshStandardMaterial
          color="#FFF2CC"
          emissive="#FFB347"
          emissiveIntensity={windowGlow}
          roughness={0.45}
        />
      </mesh>
      <mesh position={[0.74, 0.52, 0]}>
        <boxGeometry args={[0.04, 0.36, 0.42]} />
        <meshStandardMaterial
          color="#FFF2CC"
          emissive="#FFB347"
          emissiveIntensity={windowGlow}
          roughness={0.45}
        />
      </mesh>
      {/* Warm wooden eaves roof */}
      <mesh position={[0, 1.24, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[1.28, 0.85, 4]} />
        <meshStandardMaterial color="#C88246" roughness={0.82} flatShading />
      </mesh>
      {/* Static white snow roof blanket */}
      <mesh position={[0, 1.32, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[1.24, 0.8, 4]} />
        <meshStandardMaterial color="#F5F8FC" roughness={0.8} flatShading />
      </mesh>
      {/* Tiny stone chimney */}
      <mesh position={[-0.42, 1.45, -0.2]} castShadow>
        <boxGeometry args={[0.2, 0.48, 0.2]} />
        <meshStandardMaterial color="#8E7E70" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

interface SailboatProps {
  position: [number, number, number];
  rotationY: number;
  phase: number;
  lanternGlow: number;
}

function MooredSailboat({ position, rotationY, phase, lanternGlow }: SailboatProps) {
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y = position[1] + Math.sin(t * 1.4 + phase) * 0.05;
    ref.current.rotation.z = Math.sin(t * 1.1 + phase) * 0.04;
    ref.current.rotation.x = Math.cos(t * 0.9 + phase) * 0.025;
  });

  return (
    <group ref={ref} position={position} rotation={[0, rotationY, 0]}>
      {/* Dark wooden boat hull */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.42, 2.35]} />
        <meshStandardMaterial color="#6D4A31" roughness={0.86} flatShading />
      </mesh>
      {/* Tapered bow */}
      <mesh position={[0, 0.22, 1.45]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <coneGeometry args={[0.56, 0.72, 4]} />
        <meshStandardMaterial color="#6D4A31" roughness={0.86} flatShading />
      </mesh>
      {/* Deck */}
      <mesh position={[0, 0.39, 0]} receiveShadow>
        <boxGeometry args={[0.84, 0.06, 2.2]} />
        <meshStandardMaterial color="#B58558" roughness={0.85} flatShading />
      </mesh>
      {/* Main & fore masts */}
      <mesh position={[0, 1.45, -0.15]} castShadow>
        <cylinderGeometry args={[0.045, 0.06, 2.25, 5]} />
        <meshStandardMaterial color="#593B26" roughness={0.88} flatShading />
      </mesh>
      <mesh position={[0, 1.15, 0.65]} castShadow>
        <cylinderGeometry args={[0.035, 0.048, 1.6, 5]} />
        <meshStandardMaterial color="#593B26" roughness={0.88} flatShading />
      </mesh>
      {/* Billowing low-poly cream sails */}
      <mesh position={[0, 1.52, -0.02]} rotation={[0.12, 0, 0]} castShadow>
        <boxGeometry args={[1.38, 1.25, 0.07]} />
        <meshStandardMaterial color="#F6F2EA" roughness={0.78} flatShading />
      </mesh>
      <mesh position={[0, 1.24, 0.76]} rotation={[0.14, 0, 0]} castShadow>
        <boxGeometry args={[0.98, 0.88, 0.06]} />
        <meshStandardMaterial color="#EFEAE0" roughness={0.78} flatShading />
      </mesh>
      {/* Tiny glowing stern lantern */}
      <mesh position={[0, 0.65, -1.08]}>
        <octahedronGeometry args={[0.1, 0]} />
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

export function LobbyArchitecture({ lampStrength }: LobbyArchitectureProps) {
  const showToast = useWorldStore((s) => s.showToast);
  const windowGlow = 0.25 + lampStrength * 2.15;
  const lanternGlow = 0.32 + lampStrength * 2.35;

  const handleHallClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    showToast(
      'Đại Sảnh Mùa Đông · Sảnh Lobby Trung Tâm',
      'Nơi hội tụ của cả nhóm trước khi khởi hành tới 4 hòn đảo vệ tinh.',
    );
  };

  return (
    <group>
      {/* GRAND MULTI-TIERED WINTER CASTLE / HALL (Centerpiece inspired by Ref Image 1) */}
      <group
        position={[0, 1.4, -0.45]}
        onClick={handleHallClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Base stone plinth */}
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.6, 0.32, 3.8]} />
          <meshStandardMaterial color="#9E9489" roughness={0.9} flatShading />
        </mesh>

        {/* Tier 1: Lower Hall Body */}
        <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.1, 1.7, 3.25]} />
          <meshStandardMaterial color="#EFE5D5" roughness={0.85} flatShading />
        </mesh>
        {/* Dark timber structural ribs on front & back */}
        {[-1.95, -0.95, 0.95, 1.95].map((x, idx) => (
          <mesh key={idx} position={[x, 1.15, 1.64]} castShadow>
            <boxGeometry args={[0.16, 1.72, 0.12]} />
            <meshStandardMaterial color="#5E422E" roughness={0.88} flatShading />
          </mesh>
        ))}

        {/* Front arched grand entrance porch */}
        <mesh position={[0, 0.9, 1.85]} castShadow receiveShadow>
          <boxGeometry args={[1.4, 1.32, 0.52]} />
          <meshStandardMaterial color="#6D4B34" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 0.8, 2.13]}>
          <boxGeometry args={[0.85, 1.05, 0.05]} />
          <meshStandardMaterial
            color="#FFEFC8"
            emissive="#FFAD42"
            emissiveIntensity={windowGlow}
            roughness={0.45}
          />
        </mesh>
        {/* Porch snow roof */}
        <mesh position={[0, 1.72, 1.88]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.1, 0.45, 4]} />
          <meshStandardMaterial color="#F6F9FD" roughness={0.8} flatShading />
        </mesh>

        {/* Lower hall warm glowing windows */}
        {[-1.45, 1.45].map((x, idx) => (
          <mesh key={idx} position={[x, 1.2, 1.65]}>
            <boxGeometry args={[0.55, 0.68, 0.05]} />
            <meshStandardMaterial
              color="#FFF0C8"
              emissive="#FFB64B"
              emissiveIntensity={windowGlow}
              roughness={0.45}
            />
          </mesh>
        ))}
        {/* Side glowing windows */}
        {[-0.85, 0.85].map((z, idx) => (
          <group key={idx}>
            <mesh position={[2.07, 1.18, z]}>
              <boxGeometry args={[0.05, 0.62, 0.48]} />
              <meshStandardMaterial
                color="#FFF0C8"
                emissive="#FFB64B"
                emissiveIntensity={windowGlow}
                roughness={0.45}
              />
            </mesh>
            <mesh position={[-2.07, 1.18, z]}>
              <boxGeometry args={[0.05, 0.62, 0.48]} />
              <meshStandardMaterial
                color="#FFF0C8"
                emissive="#FFB64B"
                emissiveIntensity={windowGlow}
                roughness={0.45}
              />
            </mesh>
          </group>
        ))}

        {/* Tier 1 Sloped Roof (warm gold-amber eaves + static snow cap) */}
        <mesh position={[0, 2.48, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[3.45, 1.25, 4]} />
          <meshStandardMaterial color="#D48D3B" roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0, 2.58, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[3.32, 1.15, 4]} />
          <meshStandardMaterial color="#F5F8FC" roughness={0.8} flatShading />
        </mesh>

        {/* Flanking Twin Turret Towers */}
        {[-2.15, 2.15].map((tx, idx) => (
          <group key={idx} position={[tx, 1.55, 0.3]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.92, 2.15, 0.92]} />
              <meshStandardMaterial color="#E9DFCE" roughness={0.86} flatShading />
            </mesh>
            <mesh position={[0, 0.25, 0.48]}>
              <boxGeometry args={[0.28, 0.56, 0.04]} />
              <meshStandardMaterial
                color="#FFF0C8"
                emissive="#FFB64B"
                emissiveIntensity={windowGlow}
                roughness={0.45}
              />
            </mesh>
            <mesh position={[0, 1.48, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[0.8, 0.95, 4]} />
              <meshStandardMaterial color="#D48D3B" roughness={0.8} flatShading />
            </mesh>
            <mesh position={[0, 1.56, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[0.74, 0.88, 4]} />
              <meshStandardMaterial color="#F7FAFD" roughness={0.78} flatShading />
            </mesh>
          </group>
        ))}

        {/* Tier 2: Upper Grand Spire Hall */}
        <mesh position={[0, 3.45, -0.1]} castShadow receiveShadow>
          <boxGeometry args={[2.35, 1.55, 2.05]} />
          <meshStandardMaterial color="#F2E9DA" roughness={0.85} flatShading />
        </mesh>
        {/* Row of upper glowing castle windows */}
        {[-0.72, 0, 0.72].map((wx, idx) => (
          <group key={idx}>
            <mesh position={[wx, 3.55, 0.94]}>
              <boxGeometry args={[0.3, 0.62, 0.05]} />
              <meshStandardMaterial
                color="#FFF2CC"
                emissive="#FFBA4F"
                emissiveIntensity={windowGlow}
                roughness={0.42}
              />
            </mesh>
            <mesh position={[wx, 3.55, -1.14]}>
              <boxGeometry args={[0.3, 0.62, 0.05]} />
              <meshStandardMaterial
                color="#FFF2CC"
                emissive="#FFBA4F"
                emissiveIntensity={windowGlow}
                roughness={0.42}
              />
            </mesh>
          </group>
        ))}

        {/* Tier 2 Tall Steep Roof (gold-amber trim + crisp static snow blanket) */}
        <mesh position={[0, 5.05, -0.1]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[2.08, 1.85, 4]} />
          <meshStandardMaterial color="#D8923A" roughness={0.78} flatShading />
        </mesh>
        <mesh position={[0, 5.18, -0.1]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[1.95, 1.72, 4]} />
          <meshStandardMaterial color="#F7FAFD" roughness={0.78} flatShading />
        </mesh>

        {/* Golden finial spire */}
        <mesh position={[0, 6.22, -0.1]} castShadow>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial
            color="#FFE27A"
            emissive="#FFBD3B"
            emissiveIntensity={0.4 + lampStrength * 1.8}
            roughness={0.35}
            flatShading
          />
        </mesh>

        {/* Entrance lantern posts */}
        {[-1.05, 1.05].map((lx, idx) => (
          <group key={idx} position={[lx, 0.32, 2.42]}>
            <mesh position={[0, 0.45, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.055, 0.9, 5]} />
              <meshStandardMaterial color="#5B3F2C" roughness={0.88} flatShading />
            </mesh>
            <mesh position={[0, 0.96, 0]}>
              <octahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial
                color="#FFF2CC"
                emissive="#FFB24C"
                emissiveIntensity={lanternGlow}
                roughness={0.4}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* 3 Cozy Snow-Roofed Village Cottages around the Lobby Plaza */}
      <CozyCottage position={[-3.35, 0.88, 2.55]} rotationY={0.58} scale={0.92} windowGlow={windowGlow} />
      <CozyCottage position={[3.45, 0.88, 2.35]} rotationY={-0.65} scale={0.88} windowGlow={windowGlow} />
      <CozyCottage position={[3.2, 0.88, -2.8]} rotationY={-2.35} scale={0.84} windowGlow={windowGlow} />

      {/* 2 Moored Wooden Sailboats inside the circular turquoise lake (Ref Image 1) */}
      <MooredSailboat
        position={[-7.1, 0.24, 2.8]}
        rotationY={0.48}
        phase={0.3}
        lanternGlow={lanternGlow}
      />
      <MooredSailboat
        position={[7.25, 0.24, -1.9]}
        rotationY={-2.55}
        phase={2.6}
        lanternGlow={lanternGlow}
      />
    </group>
  );
}
