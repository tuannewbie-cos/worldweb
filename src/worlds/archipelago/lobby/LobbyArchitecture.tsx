import { useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import type * as THREE from 'three';
import { useWorldStore } from '@/store/useWorldStore';

interface LobbyArchitectureProps {
  lampStrength: number;
}

function CozyCottage({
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
      <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 1.9, 2.35]} />
        <meshStandardMaterial color="#EFE4D2" roughness={0.86} flatShading />
      </mesh>
      <mesh position={[0, 0.92, 1.2]}>
        <boxGeometry args={[0.85, 0.88, 0.06]} />
        <meshStandardMaterial
          color="#FFF2CC"
          emissive="#FFB347"
          emissiveIntensity={windowGlow}
          roughness={0.45}
        />
      </mesh>
      <mesh position={[1.43, 0.96, 0]}>
        <boxGeometry args={[0.06, 0.72, 0.84]} />
        <meshStandardMaterial
          color="#FFF2CC"
          emissive="#FFB347"
          emissiveIntensity={windowGlow}
          roughness={0.45}
        />
      </mesh>
      <mesh position={[0, 2.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[2.45, 1.65, 4]} />
        <meshStandardMaterial color="#C88246" roughness={0.82} flatShading />
      </mesh>
      <mesh position={[0, 2.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[2.36, 1.55, 4]} />
        <meshStandardMaterial color="#F5F8FC" roughness={0.8} flatShading />
      </mesh>
      <mesh position={[-0.78, 2.85, -0.35]} castShadow>
        <boxGeometry args={[0.38, 0.9, 0.38]} />
        <meshStandardMaterial color="#8E7E70" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

function ChristmasMarketStall({
  position,
  rotationY,
  windowGlow,
}: {
  position: [number, number, number];
  rotationY: number;
  windowGlow: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Wooden counter base */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.9, 1.25]} />
        <meshStandardMaterial color="#8E5E3A" roughness={0.86} flatShading />
      </mesh>
      {/* Corner posts */}
      {[
        [-1.0, 1.2, -0.52],
        [1.0, 1.2, -0.52],
        [-1.0, 1.2, 0.52],
        [1.0, 1.2, 0.52],
      ].map(([px, py, pz], idx) => (
        <mesh key={idx} position={[px, py, pz]} castShadow>
          <boxGeometry args={[0.12, 1.6, 0.12]} />
          <meshStandardMaterial color="#67462E" roughness={0.88} flatShading />
        </mesh>
      ))}
      {/* Warm glowing festive counter lantern */}
      <mesh position={[0, 1.68, 0.15]}>
        <octahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial
          color="#FFF2CC"
          emissive="#FFB24C"
          emissiveIntensity={windowGlow}
          roughness={0.4}
        />
      </mesh>
      {/* Festive red-and-cream striped snow-dusted awning roof */}
      <mesh position={[0, 2.08, 0]} rotation={[0.14, 0, 0]} castShadow>
        <boxGeometry args={[2.45, 0.16, 1.6]} />
        <meshStandardMaterial color="#C8463F" roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0, 2.19, -0.04]} rotation={[0.14, 0, 0]}>
        <boxGeometry args={[2.48, 0.1, 1.52]} />
        <meshStandardMaterial color="#F5F8FC" roughness={0.8} flatShading />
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
    ref.current.position.y = position[1] + Math.sin(t * 1.25 + phase) * 0.12;
    ref.current.rotation.z = Math.sin(t * 1.0 + phase) * 0.035;
    ref.current.rotation.x = Math.cos(t * 0.8 + phase) * 0.02;
  });

  return (
    <group ref={ref} position={position} rotation={[0, rotationY, 0]} scale={1.75}>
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
      <mesh position={[0, 1.25, 0.72]} castShadow>
        <cylinderGeometry args={[0.04, 0.055, 1.75, 5]} />
        <meshStandardMaterial color="#593B26" roughness={0.88} flatShading />
      </mesh>
      <mesh position={[0, 1.64, -0.02]} rotation={[0.12, 0, 0]} castShadow>
        <boxGeometry args={[1.48, 1.35, 0.08]} />
        <meshStandardMaterial color="#F6F2EA" roughness={0.78} flatShading />
      </mesh>
      <mesh position={[0, 1.32, 0.82]} rotation={[0.14, 0, 0]} castShadow>
        <boxGeometry args={[1.05, 0.94, 0.07]} />
        <meshStandardMaterial color="#EFEAE0" roughness={0.78} flatShading />
      </mesh>
      <mesh position={[0, 0.72, -1.16]}>
        <octahedronGeometry args={[0.12, 0]} />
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
  const windowGlow = 0.28 + lampStrength * 2.15;
  const lanternGlow = 0.35 + lampStrength * 2.35;

  const handleHallClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    showToast(
      'Đại Sảnh Mùa Đông · Sảnh Lobby Trung Tâm',
      'Quảng trường tuyết, tháp đồng hồ, chợ Giáng Sinh và 4 Bến Tàu Bay kết nối 4 hòn đảo.',
    );
  };

  return (
    <group>
      {/* MONUMENTAL MULTI-TIERED WINTER CASTLE / GRAND HALL (2.5x proportions) */}
      <group
        position={[0, 3.05, -2.1]}
        onClick={handleHallClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Broad Stone Plinth */}
        <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[9.4, 0.7, 7.6]} />
          <meshStandardMaterial color="#9E9489" roughness={0.9} flatShading />
        </mesh>

        {/* Tier 1: Lower Grand Hall */}
        <mesh position={[0, 2.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[8.4, 3.4, 6.5]} />
          <meshStandardMaterial color="#EFE5D5" roughness={0.85} flatShading />
        </mesh>

        {/* Timber Structural Pilasters & Balcony */}
        {[-3.9, -2.0, 2.0, 3.9].map((x, idx) => (
          <mesh key={idx} position={[x, 2.3, 3.28]} castShadow>
            <boxGeometry args={[0.3, 3.45, 0.24]} />
            <meshStandardMaterial color="#5E422E" roughness={0.88} flatShading />
          </mesh>
        ))}
        {/* Upper Front Balcony */}
        <mesh position={[0, 2.75, 3.72]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.24, 0.95]} />
          <meshStandardMaterial color="#8E6846" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 3.12, 4.15]} castShadow>
          <boxGeometry args={[3.4, 0.5, 0.14]} />
          <meshStandardMaterial color="#68472F" roughness={0.86} flatShading />
        </mesh>

        {/* Arched Grand Entrance Porch */}
        <mesh position={[0, 1.55, 3.65]} castShadow receiveShadow>
          <boxGeometry args={[2.75, 2.35, 0.95]} />
          <meshStandardMaterial color="#6D4B34" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 1.45, 4.16]}>
          <boxGeometry args={[1.65, 1.95, 0.08]} />
          <meshStandardMaterial
            color="#FFEFC8"
            emissive="#FFAD42"
            emissiveIntensity={windowGlow}
            roughness={0.45}
          />
        </mesh>

        {/* Lower Glowing Windows */}
        {[-2.95, 2.95].map((x, idx) => (
          <mesh key={idx} position={[x, 2.2, 3.28]}>
            <boxGeometry args={[1.15, 1.38, 0.08]} />
            <meshStandardMaterial
              color="#FFF0C8"
              emissive="#FFB64B"
              emissiveIntensity={windowGlow}
              roughness={0.45}
            />
          </mesh>
        ))}

        {/* Tier 1 Sloped Roof + Static White Snow Blanket */}
        <mesh position={[0, 4.95, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[7.1, 2.55, 4]} />
          <meshStandardMaterial color="#D48D3B" roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0, 5.18, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[6.85, 2.38, 4]} />
          <meshStandardMaterial color="#F5F8FC" roughness={0.8} flatShading />
        </mesh>

        {/* 4 Corner Turret Towers with Snow Spires */}
        {[
          [-4.35, 2.5, 2.45],
          [4.35, 2.5, 2.45],
          [-4.35, 2.5, -2.45],
          [4.35, 2.5, -2.45],
        ].map(([tx, ty, tz], idx) => (
          <group key={idx} position={[tx, ty, tz]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.85, 4.3, 1.85]} />
              <meshStandardMaterial color="#E9DFCE" roughness={0.86} flatShading />
            </mesh>
            <mesh position={[0, 0.6, tz > 0 ? 0.96 : -0.96]}>
              <boxGeometry args={[0.56, 1.15, 0.08]} />
              <meshStandardMaterial
                color="#FFF0C8"
                emissive="#FFB64B"
                emissiveIntensity={windowGlow}
                roughness={0.45}
              />
            </mesh>
            <mesh position={[0, 2.95, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[1.65, 2.1, 4]} />
              <meshStandardMaterial color="#D48D3B" roughness={0.8} flatShading />
            </mesh>
            <mesh position={[0, 3.12, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[1.54, 1.95, 4]} />
              <meshStandardMaterial color="#F7FAFD" roughness={0.78} flatShading />
            </mesh>
          </group>
        ))}

        {/* Tier 2: Upper Cathedral Hall */}
        <mesh position={[0, 6.85, -0.2]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 3.1, 4.1]} />
          <meshStandardMaterial color="#F2E9DA" roughness={0.85} flatShading />
        </mesh>
        {[-1.4, 0, 1.4].map((wx, idx) => (
          <group key={idx}>
            <mesh position={[wx, 7.05, 1.88]}>
              <boxGeometry args={[0.62, 1.3, 0.08]} />
              <meshStandardMaterial
                color="#FFF2CC"
                emissive="#FFBA4F"
                emissiveIntensity={windowGlow}
                roughness={0.42}
              />
            </mesh>
            <mesh position={[wx, 7.05, -2.28]}>
              <boxGeometry args={[0.62, 1.3, 0.08]} />
              <meshStandardMaterial
                color="#FFF2CC"
                emissive="#FFBA4F"
                emissiveIntensity={windowGlow}
                roughness={0.42}
              />
            </mesh>
          </group>
        ))}

        {/* Tier 2 Tall Steep Snow Roof + Golden Spire Finial */}
        <mesh position={[0, 10.1, -0.2]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[4.25, 3.85, 4]} />
          <meshStandardMaterial color="#D8923A" roughness={0.78} flatShading />
        </mesh>
        <mesh position={[0, 10.35, -0.2]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[4.02, 3.6, 4]} />
          <meshStandardMaterial color="#F7FAFD" roughness={0.78} flatShading />
        </mesh>
        <mesh position={[0, 12.5, -0.2]} castShadow>
          <octahedronGeometry args={[0.48, 0]} />
          <meshStandardMaterial
            color="#FFE27A"
            emissive="#FFBD3B"
            emissiveIntensity={0.45 + lampStrength * 1.9}
            roughness={0.35}
            flatShading
          />
        </mesh>
      </group>

      {/* WINTER CLOCK TOWER (Tháp Đồng Hồ Mùa Đông) */}
      <group position={[-8.8, 1.85, -4.6]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 3.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 7.6, 2.5]} />
          <meshStandardMaterial color="#C8BCAD" roughness={0.88} flatShading />
        </mesh>
        {/* Glowing Clock Dials on Front & Back */}
        {[1.28, -1.28].map((cz, idx) => (
          <group key={idx} position={[0, 6.2, cz]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.78, 0.78, 0.08, 12]} />
              <meshStandardMaterial
                color="#FFF8E2"
                emissive="#FFCF6B"
                emissiveIntensity={0.35 + lampStrength * 1.9}
                roughness={0.4}
              />
            </mesh>
            <mesh position={[0, 0.16, cz > 0 ? 0.06 : -0.06]}>
              <boxGeometry args={[0.08, 0.45, 0.04]} />
              <meshStandardMaterial color="#3E3125" />
            </mesh>
            <mesh position={[0.18, 0, cz > 0 ? 0.06 : -0.06]}>
              <boxGeometry args={[0.38, 0.07, 0.04]} />
              <meshStandardMaterial color="#3E3125" />
            </mesh>
          </group>
        ))}
        {/* Clock Tower Snow Spire */}
        <mesh position={[0, 8.95, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.15, 2.8, 4]} />
          <meshStandardMaterial color="#C88246" roughness={0.82} flatShading />
        </mesh>
        <mesh position={[0, 9.15, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.02, 2.6, 4]} />
          <meshStandardMaterial color="#F7FAFD" roughness={0.78} flatShading />
        </mesh>
      </group>

      {/* CENTRAL FROZEN FOUNTAIN PLAZA + WOODEN BENCHES */}
      <group position={[0, 1.85, 8.2]}>
        {/* Outer octagonal stone fountain basin */}
        <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.55, 2.75, 0.7, 8]} />
          <meshStandardMaterial color="#BEB6AA" roughness={0.88} flatShading />
        </mesh>
        {/* Crystalline frozen icy water surface */}
        <mesh position={[0, 0.65, 0]} receiveShadow>
          <cylinderGeometry args={[2.15, 2.15, 0.14, 8]} />
          <meshStandardMaterial
            color="#8CE2F2"
            emissive="#2B8EA6"
            emissiveIntensity={0.2 + lampStrength * 0.65}
            roughness={0.22}
            flatShading
          />
        </mesh>
        {/* Sculpted ice fountain spire */}
        <mesh position={[0, 1.45, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.68, 1.55, 6]} />
          <meshStandardMaterial color="#D5D0C7" roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 2.45, 0]}>
          <octahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial
            color="#C9F5FF"
            emissive="#64DBFF"
            emissiveIntensity={0.3 + lampStrength * 1.4}
            roughness={0.25}
            flatShading
          />
        </mesh>
        {/* 4 Wooden Plaza Benches around the fountain */}
        {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((ang, idx) => (
          <group
            key={idx}
            position={[Math.sin(ang) * 3.6, 0.25, Math.cos(ang) * 3.6]}
            rotation={[0, ang + Math.PI, 0]}
          >
            <mesh position={[0, 0.22, 0]} castShadow>
              <boxGeometry args={[1.4, 0.12, 0.48]} />
              <meshStandardMaterial color="#9E6E47" roughness={0.86} flatShading />
            </mesh>
            <mesh position={[0, 0.52, -0.2]} castShadow>
              <boxGeometry args={[1.4, 0.36, 0.1]} />
              <meshStandardMaterial color="#875C3B" roughness={0.86} flatShading />
            </mesh>
          </group>
        ))}
      </group>

      {/* 4 Festive Christmas Market Stalls */}
      <ChristmasMarketStall position={[-5.4, 1.85, 8.6]} rotationY={0.45} windowGlow={windowGlow} />
      <ChristmasMarketStall position={[5.4, 1.85, 8.6]} rotationY={-0.45} windowGlow={windowGlow} />
      <ChristmasMarketStall position={[-8.8, 1.85, 2.2]} rotationY={1.25} windowGlow={windowGlow} />
      <ChristmasMarketStall position={[8.8, 1.85, 2.2]} rotationY={-1.25} windowGlow={windowGlow} />

      {/* 4 Cozy Snow-Roofed Village Cottages */}
      <CozyCottage position={[-8.8, 1.85, 6.2]} rotationY={0.62} scale={0.95} windowGlow={windowGlow} />
      <CozyCottage position={[8.8, 1.85, 6.0]} rotationY={-0.68} scale={0.92} windowGlow={windowGlow} />
      <CozyCottage position={[8.8, 1.85, -5.8]} rotationY={-2.3} scale={0.9} windowGlow={windowGlow} />
      <CozyCottage position={[-5.8, 1.85, -10.2]} rotationY={2.75} scale={0.88} windowGlow={windowGlow} />

      {/* 3 Larger Wooden Sailing Ships moored in the wide Turquoise Lake Ring */}
      <MooredSailboat position={[-18.2, 0.55, 6.4]} rotationY={0.48} phase={0.3} lanternGlow={lanternGlow} />
      <MooredSailboat position={[18.5, 0.55, -5.2]} rotationY={-2.55} phase={2.4} lanternGlow={lanternGlow} />
      <MooredSailboat position={[-4.8, 0.55, -18.8]} rotationY={1.45} phase={4.1} lanternGlow={lanternGlow} />
    </group>
  );
}
