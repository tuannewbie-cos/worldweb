import { useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type * as THREE from 'three';
import { useWorldStore } from '@/store/useWorldStore';
import { useAirshipStore } from '@/features/airship/store/useAirshipStore';
import { LOBBY_GATE_STYLES } from './dockThemes';

interface LobbyCommandDockProps {
  gateIndex: 1 | 2 | 3 | 4;
  lampStrength: number;
  position: [number, number, number];
  rotationY: number;
}

/**
 * Monumental Pick Me Up Fortress Airship Dock mounted on the 2x Central Lobby outer ring.
 * Each of the 4 directional gates has a distinct glowing emissive command crystal color
 * (NE Ruby Red, NW Jade Cyan, SW Amethyst Purple, SE Imperial Gold) + waving banners.
 */
export function LobbyCommandDock({
  gateIndex,
  lampStrength,
  position,
  rotationY,
}: LobbyCommandDockProps) {
  const [hovered, setHovered] = useState(false);
  const crystalLeftRef = useRef<THREE.Mesh>(null);
  const crystalRightRef = useRef<THREE.Mesh>(null);
  const bannerLeftRef = useRef<THREE.Mesh>(null);
  const bannerRightRef = useRef<THREE.Mesh>(null);

  const showToast = useWorldStore((s) => s.showToast);
  const selectCameraPreset = useWorldStore((s) => s.selectCameraPreset);
  const dispatchSelectedShipToDock = useAirshipStore((s) => s.dispatchSelectedShipToDock);
  const selectedShipId = useAirshipStore((s) => s.selectedShipId);
  const setPanelExpanded = useAirshipStore((s) => s.setPanelExpanded);

  const style = LOBBY_GATE_STYLES[gateIndex];
  const crystalGlow = 0.85 + lampStrength * 2.6 + (hovered ? 0.65 : 0);
  const runwayGlow = 0.55 + lampStrength * 2.2;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const bob = Math.sin(t * 1.8 + gateIndex) * 0.22;
    if (crystalLeftRef.current) {
      crystalLeftRef.current.rotation.y = t * 1.1;
      crystalLeftRef.current.position.y = 6.95 + bob;
    }
    if (crystalRightRef.current) {
      crystalRightRef.current.rotation.y = -t * 1.1;
      crystalRightRef.current.position.y = 6.95 - bob;
    }
    const sway = Math.sin(t * 2.4 + gateIndex) * 0.14;
    if (bannerLeftRef.current) bannerLeftRef.current.rotation.x = sway;
    if (bannerRightRef.current) bannerRightRef.current.rotation.x = -sway;
  });

  const handleDockClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const launched = dispatchSelectedShipToDock(style.dockId);
    setPanelExpanded(true);
    const shipNum = selectedShipId.replace('island-', '');
    if (launched) {
      showToast(
        `Gọi Tàu Đảo ${shipNum} tới ${style.name}`,
        'Đèn hiệu tinh thể Sảnh Lobby đang dẫn hướng tàu hạ cánh...',
      );
    } else {
      selectCameraPreset('airship');
      showToast(
        `Tàu Đảo ${shipNum} đang đậu tại ${style.name}`,
        'Chọn bến khác để cho tàu xuất phát.',
      );
    }
  };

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
      {/* Massive Fortress Stone Abutment + Static Snow Lip */}
      <mesh position={[0, -0.4, 0.5]} castShadow receiveShadow>
        <boxGeometry args={[9.8, 1.4, 3.2]} />
        <meshStandardMaterial color="#9E9284" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.34, 0.5]} receiveShadow>
        <boxGeometry args={[10.0, 0.2, 3.3]} />
        <meshStandardMaterial color="#F3F7FB" roughness={0.82} flatShading />
      </mesh>

      {/* Grand Projecting Fortress Landing Deck (7.6w x 11.4l) */}
      <mesh position={[0, 0.18, 5.7]} castShadow receiveShadow>
        <boxGeometry args={[7.6, 0.44, 11.4]} />
        <meshStandardMaterial
          color={hovered ? '#C9B7A2' : '#B5A38F'}
          roughness={0.85}
          flatShading
        />
      </mesh>

      {/* Stone Parapet Curbs + Brass Trim */}
      {[-3.7, 3.7].map((sx, idx) => (
        <group key={idx} position={[sx, 0.42, 5.7]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.45, 0.4, 11.5]} />
            <meshStandardMaterial color="#8F8275" roughness={0.9} flatShading />
          </mesh>
          <mesh position={[0, 0.26, 0]}>
            <boxGeometry args={[0.5, 0.14, 11.55]} />
            <meshStandardMaterial color="#F4F8FC" roughness={0.8} flatShading />
          </mesh>
        </group>
      ))}

      {/* Central Metallic Runway Strip & Color-Coded Guide Lights */}
      <mesh position={[0, 0.42, 5.9]} receiveShadow>
        <boxGeometry args={[3.4, 0.05, 10.6]} />
        <meshStandardMaterial color="#6D635B" roughness={0.78} flatShading />
      </mesh>
      {[1.6, 3.1, 4.6, 6.1, 7.6, 9.1, 10.4].map((pz, idx) => (
        <group key={idx}>
          {[-3.0, 3.0].map((lx, lIdx) => (
            <mesh key={lIdx} position={[lx, 0.46, pz]}>
              <boxGeometry args={[0.26, 0.1, 0.34]} />
              <meshStandardMaterial
                color={style.crystalColor}
                emissive={style.crystalEmissive}
                emissiveIntensity={runwayGlow}
                roughness={0.3}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Underside Heavy Stone & Timber Buttresses */}
      {[-2.8, 0, 2.8].map((sx, idx) => (
        <mesh key={idx} position={[sx, -1.8, 4.6]} rotation={[0.58, 0, 0]} castShadow>
          <boxGeometry args={[0.55, 5.8, 0.55]} />
          <meshStandardMaterial color="#6F5B4B" roughness={0.9} flatShading />
        </mesh>
      ))}

      {/* High Fortress Archway Gate at Pier Base */}
      <group position={[0, 0.4, 1.4]}>
        {[-3.45, 3.45].map((px, idx) => (
          <group key={idx} position={[px, 0, 0]}>
            <mesh position={[0, 3.4, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.45, 6.8, 1.65]} />
              <meshStandardMaterial color="#A89683" roughness={0.88} flatShading />
            </mesh>
            <mesh position={[0, 7.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[1.4, 1.8, 4]} />
              <meshStandardMaterial color="#C88246" roughness={0.82} flatShading />
            </mesh>
            <mesh position={[0, 7.62, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[1.32, 1.65, 4]} />
              <meshStandardMaterial color="#F6F9FD" roughness={0.8} flatShading />
            </mesh>
            {/* Waving Faction Pennant Banner */}
            <mesh
              ref={idx === 0 ? bannerLeftRef : bannerRightRef}
              position={[0, 4.6, 0.92]}
              castShadow
            >
              <boxGeometry args={[0.92, 2.6, 0.08]} />
              <meshStandardMaterial color={style.bannerColor} roughness={0.75} flatShading />
            </mesh>
          </group>
        ))}

        {/* Fortress Arch Bridge Beam + Static Snow Cap */}
        <mesh position={[0, 6.3, 0]} castShadow>
          <boxGeometry args={[8.4, 0.95, 1.5]} />
          <meshStandardMaterial color="#9E8D7B" roughness={0.88} flatShading />
        </mesh>
        <mesh position={[0, 6.88, 0]}>
          <boxGeometry args={[8.55, 0.24, 1.58]} />
          <meshStandardMaterial color="#F5F8FC" roughness={0.8} flatShading />
        </mesh>
        {/* Glowing Gate Crest Diamond */}
        <mesh position={[0, 6.3, 0.85]}>
          <octahedronGeometry args={[0.52, 0]} />
          <meshStandardMaterial
            color={style.crystalColor}
            emissive={style.crystalEmissive}
            emissiveIntensity={crystalGlow}
            roughness={0.25}
            flatShading
          />
        </mesh>
      </group>

      {/* Twin Monumental Mooring Crystal Towers at Pier Tip */}
      {[-3.35, 3.35].map((px, idx) => (
        <group key={idx} position={[px, 0.4, 10.6]}>
          {/* Octagonal stone base */}
          <mesh position={[0, 1.1, 0]} castShadow>
            <cylinderGeometry args={[0.72, 0.92, 2.2, 6]} />
            <meshStandardMaterial color="#8E8377" roughness={0.9} flatShading />
          </mesh>
          {/* Brass mooring mast */}
          <mesh position={[0, 3.7, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.54, 3.6, 6]} />
            <meshStandardMaterial color="#C8984C" roughness={0.45} metalness={0.52} flatShading />
          </mesh>
          {/* Floating / Rotating Command Crystal */}
          <mesh ref={idx === 0 ? crystalLeftRef : crystalRightRef} position={[0, 6.95, 0]}>
            <octahedronGeometry args={[0.72, 0]} />
            <meshStandardMaterial
              color={style.crystalColor}
              emissive={style.crystalEmissive}
              emissiveIntensity={crystalGlow}
              roughness={0.2}
              flatShading
            />
          </mesh>
        </group>
      ))}

      {hovered && (
        <Html position={[0, 8.6, 5.2]} center distanceFactor={60} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-full border border-[#DFD5C0] bg-[#F7F3E9]/95 px-3 py-1 text-[11px] font-semibold text-[#3E3125] shadow-md">
            Sảnh Lobby · {style.name} (Nhấn để gọi tàu đang chọn)
          </div>
        </Html>
      )}
    </group>
  );
}
