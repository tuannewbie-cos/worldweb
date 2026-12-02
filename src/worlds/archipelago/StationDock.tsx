import { useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type * as THREE from 'three';
import { useWorldStore } from '@/store/useWorldStore';
import { useAirshipStore } from '@/features/airship/store/useAirshipStore';
import type { AirshipDockId } from '@/features/airship/types';

interface StationDockProps {
  islandIndex: 1 | 2 | 3 | 4;
  lampStrength: number;
  variant?: 'island' | 'lobby';
  position?: [number, number, number];
  rotationY?: number;
}

/**
 * Detailed vintage aviation Airship Dock (Bến Đỗ Tàu Bay) shared symmetrically
 * between each small island's Lobby-facing edge and the Lobby's 4 circular wall gates.
 */
export function StationDock({
  islandIndex,
  lampStrength,
  variant = 'island',
  position = [0, 1.45, 12.1],
  rotationY = 0,
}: StationDockProps) {
  const [hovered, setHovered] = useState(false);
  const windsockRef = useRef<THREE.Group>(null);
  const beaconLeftRef = useRef<THREE.Mesh>(null);
  const beaconRightRef = useRef<THREE.Mesh>(null);
  const showToast = useWorldStore((s) => s.showToast);
  const selectCameraPreset = useWorldStore((s) => s.selectCameraPreset);
  const dispatchToDock = useAirshipStore((s) => s.dispatchToDock);
  const setPanelExpanded = useAirshipStore((s) => s.setPanelExpanded);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (windsockRef.current) {
      windsockRef.current.rotation.y = Math.sin(t * 2.1 + islandIndex) * 0.28;
      windsockRef.current.rotation.z = Math.cos(t * 2.9 + islandIndex) * 0.1;
    }
    if (beaconLeftRef.current) beaconLeftRef.current.rotation.y = t * 1.3;
    if (beaconRightRef.current) beaconRightRef.current.rotation.y = -t * 1.3;
  });

  const handleDockClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const targetDock: AirshipDockId =
      variant === 'lobby' ? 'lobby' : (`island-${islandIndex}` as AirshipDockId);
    const dockName = variant === 'lobby' ? `Sảnh Lobby (Cổng ${islandIndex})` : `Đảo ${islandIndex}`;
    const launched = dispatchToDock(targetDock, variant === 'lobby' ? islandIndex : undefined);
    setPanelExpanded(true);
    if (launched) {
      showToast(
        `Gọi Tàu Bay tới Bến ${dockName}`,
        'Tàu đang rời bến và bay qua tầng mây mù...',
      );
    } else {
      selectCameraPreset('airship');
      showToast(
        `Tàu Bay đang neo đậu tại Bến ${dockName}`,
        'Chọn bến khác trên bảng Tàu Bay để xuất phát.',
      );
    }
  };

  const beaconGlow = 0.55 + lampStrength * 2.3 + (hovered ? 0.5 : 0);
  const runwayGlow = 0.45 + lampStrength * 2.2;
  const isLobby = variant === 'lobby';

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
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
      {/* Stone abutment foundation connecting island edge to pier */}
      <mesh position={[0, -0.15, 0.2]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 0.72, 1.8]} />
        <meshStandardMaterial color="#9E9386" roughness={0.9} flatShading />
      </mesh>
      {isLobby && (
        <mesh position={[0, 0.25, 0.2]} receiveShadow>
          <boxGeometry args={[4.95, 0.14, 1.9]} />
          <meshStandardMaterial color="#F3F7FB" roughness={0.82} flatShading />
        </mesh>
      )}

      {/* Long projecting timber & stone airship landing pier */}
      <mesh position={[0, 0.12, 3.0]} castShadow receiveShadow>
        <boxGeometry args={[4.1, 0.28, 5.9]} />
        <meshStandardMaterial
          color={hovered ? '#C99664' : '#B48356'}
          roughness={0.85}
          flatShading
        />
      </mesh>
      {/* Stone side curbs */}
      {[-1.95, 1.95].map((sx, idx) => (
        <mesh key={idx} position={[sx, 0.24, 3.0]} castShadow receiveShadow>
          <boxGeometry args={[0.26, 0.22, 5.95]} />
          <meshStandardMaterial color="#A89E92" roughness={0.88} flatShading />
        </mesh>
      ))}

      {/* Transverse deck planking & landing strip centerline */}
      {[0.6, 1.5, 2.4, 3.3, 4.2, 5.1].map((pz, idx) => (
        <group key={idx}>
          <mesh position={[0, 0.275, pz]} receiveShadow>
            <boxGeometry args={[3.55, 0.04, 0.36]} />
            <meshStandardMaterial color="#966A43" roughness={0.88} flatShading />
          </mesh>
          {/* Runway guide lights along both edges */}
          {[-1.62, 1.62].map((lx, lIdx) => (
            <mesh key={lIdx} position={[lx, 0.31, pz]}>
              <boxGeometry args={[0.16, 0.07, 0.22]} />
              <meshStandardMaterial
                color="#FFEAB8"
                emissive="#FFAD42"
                emissiveIntensity={runwayGlow}
                roughness={0.35}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Underside angled structural timber trusses */}
      {[-1.5, 0, 1.5].map((sx, idx) => (
        <mesh key={idx} position={[sx, -0.82, 2.65]} rotation={[0.58, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 2.7, 0.24]} />
          <meshStandardMaterial color="#67462E" roughness={0.9} flatShading />
        </mesh>
      ))}

      {/* Protective side wooden & bronze railings */}
      {[-1.92, 1.92].map((rx, idx) => (
        <group key={idx} position={[rx, 0.72, 2.85]}>
          <mesh castShadow>
            <boxGeometry args={[0.12, 0.1, 4.85]} />
            <meshStandardMaterial color="#7B5538" roughness={0.86} flatShading />
          </mesh>
          <mesh position={[0, -0.22, 0]}>
            <boxGeometry args={[0.08, 0.06, 4.85]} />
            <meshStandardMaterial color="#B5804A" roughness={0.62} metalness={0.28} flatShading />
          </mesh>
          {[-2.2, -1.1, 0, 1.1, 2.2].map((pz, pIdx) => (
            <mesh key={pIdx} position={[0, -0.22, pz]} castShadow>
              <boxGeometry args={[0.13, 0.72, 0.13]} />
              <meshStandardMaterial color="#67462E" roughness={0.88} flatShading />
            </mesh>
          ))}
        </group>
      ))}

      {/* Vintage Aviation Boarding Arch (Wood + Brushed Bronze Frame) */}
      <group position={[0, 0.26, 0.95]}>
        {[-1.85, 1.85].map((px, idx) => (
          <group key={idx} position={[px, 0, 0]}>
            <mesh position={[0, 1.65, 0]} castShadow>
              <boxGeometry args={[0.32, 3.3, 0.36]} />
              <meshStandardMaterial color="#68462E" roughness={0.86} flatShading />
            </mesh>
            <mesh position={[0, 1.65, 0.2]}>
              <boxGeometry args={[0.14, 3.1, 0.06]} />
              <meshStandardMaterial color="#C88D4B" roughness={0.5} metalness={0.38} flatShading />
            </mesh>
          </group>
        ))}
        {/* Curved bronze/timber top arch segments */}
        <mesh position={[0, 3.45, 0]} castShadow>
          <boxGeometry args={[4.4, 0.38, 0.44]} />
          <meshStandardMaterial color="#68462E" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 3.74, 0]} castShadow>
          <boxGeometry args={[3.2, 0.24, 0.32]} />
          <meshStandardMaterial color="#C88D4B" roughness={0.48} metalness={0.4} flatShading />
        </mesh>
        {isLobby && (
          <mesh position={[0, 3.92, 0]}>
            <boxGeometry args={[3.3, 0.14, 0.36]} />
            <meshStandardMaterial color="#F5F8FC" roughness={0.8} flatShading />
          </mesh>
        )}
        {/* Station Signboard */}
        <mesh position={[0, 3.08, 0.24]} castShadow>
          <boxGeometry args={[2.1, 0.48, 0.1]} />
          <meshStandardMaterial color="#F2E7D3" roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0, 3.08, 0.31]}>
          <boxGeometry args={[1.7, 0.18, 0.03]} />
          <meshStandardMaterial color="#7B4B31" roughness={0.85} />
        </mesh>
      </group>

      {/* Small Sheltered Waiting Pavilion on Left Side of Pier */}
      <group position={[-2.95, 0.26, 2.35]}>
        <mesh position={[0, -0.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.95, 0.2, 2.4]} />
          <meshStandardMaterial color="#A9794F" roughness={0.86} flatShading />
        </mesh>
        {[
          [-0.82, 0.9, -1.0],
          [0.82, 0.9, -1.0],
          [-0.82, 0.9, 1.0],
          [0.82, 0.9, 1.0],
        ].map(([px, py, pz], idx) => (
          <mesh key={idx} position={[px, py, pz]} castShadow>
            <boxGeometry args={[0.14, 1.8, 0.14]} />
            <meshStandardMaterial color="#67462E" roughness={0.88} flatShading />
          </mesh>
        ))}
        {/* Wooden passenger bench */}
        <mesh position={[-0.35, 0.38, 0]} castShadow>
          <boxGeometry args={[0.52, 0.1, 1.5]} />
          <meshStandardMaterial color="#C69565" roughness={0.85} flatShading />
        </mesh>
        {/* Pitched roof (+ static snow cap on Lobby variant) */}
        <mesh position={[0, 2.08, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.82, 0.85, 4]} />
          <meshStandardMaterial color="#A85745" roughness={0.82} flatShading />
        </mesh>
        {isLobby && (
          <mesh position={[0, 2.18, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.74, 0.78, 4]} />
            <meshStandardMaterial color="#F5F8FC" roughness={0.8} flatShading />
          </mesh>
        )}
      </group>

      {/* 2 Mooring Pylons (Trụ Neo Tàu Bay) at Pier Tip with Signal Beacons */}
      {[-1.78, 1.78].map((px, idx) => (
        <group key={idx} position={[px, 0.26, 5.62]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.34, 0.7, 6]} />
            <meshStandardMaterial color="#8E867B" roughness={0.9} flatShading />
          </mesh>
          <mesh position={[0, 1.65, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.22, 2.1, 6]} />
            <meshStandardMaterial color="#C08446" roughness={0.5} metalness={0.38} flatShading />
          </mesh>
          {/* Mooring ring collar */}
          <mesh position={[0, 2.25, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.16, 6]} />
            <meshStandardMaterial color="#5E402A" roughness={0.85} flatShading />
          </mesh>
          {/* Glowing Signal Beacon */}
          <mesh ref={idx === 0 ? beaconLeftRef : beaconRightRef} position={[0, 2.95, 0]}>
            <octahedronGeometry args={[0.28, 0]} />
            <meshStandardMaterial
              color="#FFF2CC"
              emissive={idx === 0 ? '#FFAD46' : '#70E4FF'}
              emissiveIntensity={beaconGlow}
              roughness={0.3}
              flatShading
            />
          </mesh>
        </group>
      ))}

      {/* Swaying Windsock / Aviation Pennant Mast on Right Edge */}
      <group position={[2.45, 0.26, 3.6]}>
        <mesh position={[0, 1.75, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.09, 3.5, 5]} />
          <meshStandardMaterial color="#67462E" roughness={0.88} flatShading />
        </mesh>
        <group ref={windsockRef} position={[0, 3.35, 0]}>
          <mesh position={[0.42, -0.04, 0]} rotation={[0, 0, -Math.PI / 2 - 0.12]} castShadow>
            <coneGeometry args={[0.22, 0.85, 6]} />
            <meshStandardMaterial color="#D9534F" roughness={0.78} flatShading />
          </mesh>
          <mesh position={[0.92, -0.1, 0]} rotation={[0, 0, -Math.PI / 2 - 0.12]} castShadow>
            <coneGeometry args={[0.16, 0.55, 6]} />
            <meshStandardMaterial color="#F7F3E9" roughness={0.78} flatShading />
          </mesh>
        </group>
      </group>

      {hovered && (
        <Html position={[0, 4.6, 2.6]} center distanceFactor={28} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-full border border-[#DFD5C0] bg-[#F7F3E9]/95 px-3 py-1 text-[11px] font-semibold text-[#3E3125] shadow-md">
            Bến Tàu Bay Đảo {islandIndex} ↔ Sảnh Lobby
          </div>
        </Html>
      )}
    </group>
  );
}
