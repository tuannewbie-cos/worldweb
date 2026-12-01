import { useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type * as THREE from 'three';
import { useWorldStore } from '@/store/useWorldStore';

interface StationDockProps {
  islandIndex: 1 | 2 | 3 | 4;
  lampStrength: number;
}

export function StationDock({ islandIndex, lampStrength }: StationDockProps) {
  const [hovered, setHovered] = useState(false);
  const beaconRef = useRef<THREE.Mesh>(null);
  const showToast = useWorldStore((s) => s.showToast);

  useFrame((state) => {
    if (!beaconRef.current) return;
    const t = state.clock.elapsedTime;
    beaconRef.current.rotation.y = t * 1.2;
  });

  const handleDockClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    showToast(
      `Trạm tàu Đảo ${islandIndex} ↔ Sảnh Lobby — Tính năng di chuyển sẽ mở ở bản cập nhật sau`,
    );
  };

  const lanternGlow = 0.45 + lampStrength * 2.2 + (hovered ? 0.5 : 0);

  return (
    <group
      position={[0, 0.72, 4.75]}
      onClick={handleDockClick}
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
      {/* Main projecting wooden pier deck */}
      <mesh position={[0, 0.08, 0.92]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.16, 2.25]} />
        <meshStandardMaterial
          color={hovered ? '#C99664' : '#B38255'}
          roughness={0.85}
          flatShading
        />
      </mesh>

      {/* Deck cross-plank stripes */}
      {[-0.05, 0.42, 0.89, 1.36, 1.82].map((pz, idx) => (
        <mesh key={idx} position={[0, 0.17, pz]} receiveShadow>
          <boxGeometry args={[1.98, 0.03, 0.24]} />
          <meshStandardMaterial color="#966A43" roughness={0.88} flatShading />
        </mesh>
      ))}

      {/* Angled timber support struts underneath pier */}
      {[-0.78, 0.78].map((sx, idx) => (
        <group key={idx} position={[sx, -0.35, 0.95]}>
          <mesh rotation={[0.55, 0, 0]} castShadow>
            <boxGeometry args={[0.14, 1.25, 0.14]} />
            <meshStandardMaterial color="#6D4B32" roughness={0.9} flatShading />
          </mesh>
          {/* Mooring bollards at pier tip */}
          <mesh position={[0, 0.62, 0.95]} castShadow>
            <cylinderGeometry args={[0.09, 0.11, 0.42, 6]} />
            <meshStandardMaterial color="#5E402A" roughness={0.88} flatShading />
          </mesh>
        </group>
      ))}

      {/* Side wooden railings */}
      {[-0.96, 0.96].map((rx, idx) => (
        <group key={idx} position={[rx, 0.48, 0.48]}>
          <mesh castShadow>
            <boxGeometry args={[0.08, 0.08, 1.35]} />
            <meshStandardMaterial color="#7B5538" roughness={0.86} flatShading />
          </mesh>
          {[-0.55, 0.55].map((pz, pIdx) => (
            <mesh key={pIdx} position={[0, -0.18, pz]} castShadow>
              <boxGeometry args={[0.09, 0.42, 0.09]} />
              <meshStandardMaterial color="#6D4B32" roughness={0.88} flatShading />
            </mesh>
          ))}
        </group>
      ))}

      {/* Small shelter canopy over boarding platform */}
      {[
        [-0.92, 0.85, 0.25],
        [0.92, 0.85, 0.25],
        [-0.92, 0.85, 1.15],
        [0.92, 0.85, 1.15],
      ].map(([px, py, pz], idx) => (
        <mesh key={idx} position={[px, py, pz]} castShadow>
          <boxGeometry args={[0.1, 1.48, 0.1]} />
          <meshStandardMaterial color="#684730" roughness={0.88} flatShading />
        </mesh>
      ))}
      <mesh position={[0, 1.72, 0.7]} rotation={[0.08, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.35, 0.14, 1.38]} />
        <meshStandardMaterial color="#A85745" roughness={0.82} flatShading />
      </mesh>
      <mesh position={[0, 1.82, 0.7]} castShadow>
        <boxGeometry args={[2.42, 0.08, 0.22]} />
        <meshStandardMaterial color="#7A3E31" roughness={0.85} flatShading />
      </mesh>

      {/* Station Signboard mounted on roof beam */}
      <mesh position={[0, 1.48, 1.24]} castShadow>
        <boxGeometry args={[1.15, 0.3, 0.08]} />
        <meshStandardMaterial color="#F2E7D3" roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0, 1.48, 1.29]}>
        <boxGeometry args={[0.92, 0.14, 0.02]} />
        <meshStandardMaterial color="#684730" roughness={0.85} />
      </mesh>

      {/* Signal Lantern Post at the front-right tip of the dock */}
      <group position={[0.95, 0.18, 1.92]}>
        <mesh position={[0, 0.75, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.065, 1.5, 5]} />
          <meshStandardMaterial color="#593C28" roughness={0.88} flatShading />
        </mesh>
        <mesh position={[-0.14, 1.42, 0]} castShadow>
          <boxGeometry args={[0.35, 0.06, 0.06]} />
          <meshStandardMaterial color="#593C28" roughness={0.88} flatShading />
        </mesh>
        <mesh ref={beaconRef} position={[-0.26, 1.24, 0]}>
          <octahedronGeometry args={[0.17, 0]} />
          <meshStandardMaterial
            color="#FFF2CC"
            emissive="#FFAD46"
            emissiveIntensity={lanternGlow}
            roughness={0.35}
            flatShading
          />
        </mesh>
      </group>

      {hovered && (
        <Html position={[0, 2.45, 1.1]} center distanceFactor={16} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-full border border-[#DFD5C0] bg-[#F7F3E9]/95 px-3 py-1 text-[11px] font-semibold text-[#3E3125] shadow-md">
            Trạm tàu Đảo {islandIndex} ↔ Sảnh Lobby
          </div>
        </Html>
      )}
    </group>
  );
}
