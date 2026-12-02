import { useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type * as THREE from 'three';
import type { IslandSlotId, SmallIslandThemeId } from '@/types/world';
import { useWorldStore } from '@/store/useWorldStore';
import { useAirshipStore } from '@/features/airship/store/useAirshipStore';
import { ISLAND_DOCK_STYLES } from './dockThemes';

interface IslandThemedDockProps {
  slotId: IslandSlotId;
  islandIndex: 1 | 2 | 3 | 4;
  themeId: SmallIslandThemeId;
  lampStrength: number;
  position?: [number, number, number];
}

/**
 * Enlarged, theme-distinct Airship Dock for each of the 4 Player Islands.
 * Pier width 6.2 & length 9.2 so even a Tier-3 Ram-Skull Battleship looks majestic moored here.
 */
export function IslandThemedDock({
  slotId,
  islandIndex,
  themeId,
  lampStrength,
  position = [0, 1.45, 14.2],
}: IslandThemedDockProps) {
  const [hovered, setHovered] = useState(false);
  const windsockRef = useRef<THREE.Group>(null);
  const beaconLeftRef = useRef<THREE.Mesh>(null);
  const beaconRightRef = useRef<THREE.Mesh>(null);

  const showToast = useWorldStore((s) => s.showToast);
  const selectCameraPreset = useWorldStore((s) => s.selectCameraPreset);
  const dispatchSelectedShipToDock = useAirshipStore((s) => s.dispatchSelectedShipToDock);
  const selectedShipId = useAirshipStore((s) => s.selectedShipId);
  const setPanelExpanded = useAirshipStore((s) => s.setPanelExpanded);

  const style = ISLAND_DOCK_STYLES[themeId];
  const beaconGlow = 0.65 + lampStrength * 2.4 + (hovered ? 0.45 : 0);
  const runwayGlow = 0.5 + lampStrength * 2.1;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (windsockRef.current) {
      windsockRef.current.rotation.y = Math.sin(t * 2.1 + islandIndex) * 0.3;
      windsockRef.current.rotation.z = Math.cos(t * 2.8 + islandIndex) * 0.1;
    }
    if (beaconLeftRef.current) beaconLeftRef.current.rotation.y = t * 1.4;
    if (beaconRightRef.current) beaconRightRef.current.rotation.y = -t * 1.4;
  });

  const handleDockClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const launched = dispatchSelectedShipToDock(slotId);
    setPanelExpanded(true);
    const shipNum = selectedShipId.replace('island-', '');
    if (launched) {
      showToast(
        `Điều tàu Đảo ${shipNum} tới Bến Đảo ${islandIndex}`,
        `${style.label} đang bật đèn dẫn đường đón tàu...`,
      );
    } else {
      selectCameraPreset('airship');
      showToast(
        `Tàu Đảo ${shipNum} đang neo đậu tại Bến Đảo ${islandIndex}`,
        'Chọn bến khác để cho tàu cất cánh.',
      );
    }
  };

  return (
    <group
      position={position}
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
      {/* Stone abutment foundation */}
      <mesh position={[0, -0.25, 0.35]} castShadow receiveShadow>
        <boxGeometry args={[7.4, 0.95, 2.4]} />
        <meshStandardMaterial color={style.stoneColor} roughness={0.9} flatShading />
      </mesh>

      {/* Enlarged wide landing pier (6.2w x 9.2l) */}
      <mesh position={[0, 0.14, 4.6]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 0.34, 9.2]} />
        <meshStandardMaterial
          color={hovered ? style.deckHoverColor : style.deckColor}
          roughness={0.84}
          flatShading
        />
      </mesh>

      {/* Side stone curbs */}
      {[-3.0, 3.0].map((sx, idx) => (
        <mesh key={idx} position={[sx, 0.3, 4.6]} castShadow receiveShadow>
          <boxGeometry args={[0.34, 0.28, 9.25]} />
          <meshStandardMaterial color={style.stoneColor} roughness={0.88} flatShading />
        </mesh>
      ))}

      {/* Deck planks & glowing runway strips */}
      {[1.1, 2.3, 3.5, 4.7, 5.9, 7.1, 8.3].map((pz, idx) => (
        <group key={idx}>
          <mesh position={[0, 0.33, pz]} receiveShadow>
            <boxGeometry args={[5.4, 0.05, 0.44]} />
            <meshStandardMaterial color={style.plankColor} roughness={0.88} flatShading />
          </mesh>
          {[-2.48, 2.48].map((lx, lIdx) => (
            <mesh key={lIdx} position={[lx, 0.38, pz]}>
              <boxGeometry args={[0.2, 0.08, 0.28]} />
              <meshStandardMaterial
                color="#FFF2CC"
                emissive={style.beaconColor}
                emissiveIntensity={runwayGlow}
                roughness={0.35}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Heavy underside structural support trusses */}
      {[-2.2, 0, 2.2].map((sx, idx) => (
        <mesh key={idx} position={[sx, -1.25, 3.8]} rotation={[0.62, 0, 0]} castShadow>
          <boxGeometry args={[0.34, 4.1, 0.34]} />
          <meshStandardMaterial color="#5E412B" roughness={0.9} flatShading />
        </mesh>
      ))}

      {/* THEME-SPECIFIC GRAND BOARDING ARCHWAY */}
      {themeId === 'japanese' && (
        <group position={[0, 0.32, 1.5]}>
          {/* Grand Vermilion Torii Boarding Gate */}
          {[-2.65, 2.65].map((px, idx) => (
            <group key={idx} position={[px, 0, 0]}>
              <mesh position={[0, 0.45, 0]} castShadow>
                <cylinderGeometry args={[0.34, 0.42, 0.9, 6]} />
                <meshStandardMaterial color="#3A3C42" roughness={0.9} flatShading />
              </mesh>
              <mesh position={[0, 2.6, 0]} castShadow>
                <cylinderGeometry args={[0.24, 0.28, 4.4, 7]} />
                <meshStandardMaterial color="#C94335" roughness={0.78} flatShading />
              </mesh>
              {/* Hanging paper lantern */}
              <mesh position={[px > 0 ? -0.52 : 0.52, 3.35, 0.28]}>
                <cylinderGeometry args={[0.22, 0.22, 0.52, 6]} />
                <meshStandardMaterial
                  color="#FFF2D6"
                  emissive="#FF9638"
                  emissiveIntensity={beaconGlow}
                  roughness={0.35}
                />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 4.15, 0]} castShadow>
            <boxGeometry args={[6.4, 0.32, 0.38]} />
            <meshStandardMaterial color="#C94335" roughness={0.78} flatShading />
          </mesh>
          <mesh position={[0, 4.88, 0]} castShadow>
            <boxGeometry args={[7.4, 0.44, 0.56]} />
            <meshStandardMaterial color="#C94335" roughness={0.78} flatShading />
          </mesh>
          <mesh position={[0, 5.18, 0]} castShadow>
            <boxGeometry args={[7.7, 0.22, 0.66]} />
            <meshStandardMaterial color="#2D3238" roughness={0.82} flatShading />
          </mesh>
        </group>
      )}

      {themeId === 'roman' && (
        <group position={[0, 0.32, 1.5]}>
          {/* White Marble Triumphal Arch + Terracotta Frieze */}
          {[-2.75, 2.75].map((px, idx) => (
            <group key={idx} position={[px, 0, 0]}>
              <mesh position={[0, 0.45, 0]} castShadow>
                <boxGeometry args={[1.15, 0.9, 1.15]} />
                <meshStandardMaterial color="#DCD4C6" roughness={0.86} flatShading />
              </mesh>
              <mesh position={[0, 2.55, 0]} castShadow>
                <cylinderGeometry args={[0.38, 0.44, 3.6, 8]} />
                <meshStandardMaterial color="#F2EDE4" roughness={0.8} flatShading />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 4.55, 0]} castShadow>
            <boxGeometry args={[6.8, 0.72, 1.1]} />
            <meshStandardMaterial color="#EFEAE1" roughness={0.82} flatShading />
          </mesh>
          <mesh position={[0, 5.08, 0]} castShadow>
            <boxGeometry args={[7.1, 0.36, 1.25]} />
            <meshStandardMaterial color="#C55A47" roughness={0.78} flatShading />
          </mesh>
        </group>
      )}

      {themeId === 'hobbit' && (
        <group position={[0, 0.32, 1.6]}>
          {/* Circular Timber Hobbit Arch with Mossy Vine Crown */}
          <mesh position={[0, 2.45, 0]} castShadow>
            <torusGeometry args={[2.85, 0.38, 6, 16, Math.PI]} />
            <meshStandardMaterial color="#734E30" roughness={0.86} flatShading />
          </mesh>
          <mesh position={[0, 2.72, 0]} castShadow>
            <torusGeometry args={[3.15, 0.24, 5, 14, Math.PI]} />
            <meshStandardMaterial color="#5E9446" roughness={0.88} flatShading />
          </mesh>
          {[-2.85, 2.85].map((px, idx) => (
            <mesh key={idx} position={[px, 1.25, 0]} castShadow>
              <cylinderGeometry args={[0.36, 0.44, 2.5, 6]} />
              <meshStandardMaterial color="#674429" roughness={0.88} flatShading />
            </mesh>
          ))}
        </group>
      )}

      {themeId === 'meadow' && (
        <group position={[0, 0.32, 1.55]}>
          {/* Cream-and-Wood Vaulted Canopy Arch with Pastel Banner */}
          {[-2.75, 2.75].map((px, idx) => (
            <mesh key={idx} position={[px, 2.1, 0]} castShadow>
              <boxGeometry args={[0.4, 4.2, 0.44]} />
              <meshStandardMaterial color="#7C5638" roughness={0.86} flatShading />
            </mesh>
          ))}
          <mesh position={[0, 4.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <cylinderGeometry args={[0.45, 4.35, 1.35, 4]} />
            <meshStandardMaterial color="#7BA682" roughness={0.82} flatShading />
          </mesh>
          <mesh position={[0, 3.85, 0.35]}>
            <boxGeometry args={[4.4, 0.42, 0.08]} />
            <meshStandardMaterial color="#F2C2CE" roughness={0.78} flatShading />
          </mesh>
        </group>
      )}

      {/* Twin Mooring Pylons / Braziers at Pier Tip */}
      {[-2.65, 2.65].map((px, idx) => (
        <group key={idx} position={[px, 0.32, 8.7]}>
          <mesh position={[0, 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.48, 1.0, 6]} />
            <meshStandardMaterial color={style.stoneColor} roughness={0.9} flatShading />
          </mesh>
          <mesh position={[0, 2.1, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.3, 2.4, 6]} />
            <meshStandardMaterial
              color={themeId === 'japanese' ? '#C94335' : '#C08A4B'}
              roughness={0.5}
              metalness={0.35}
              flatShading
            />
          </mesh>
          <mesh ref={idx === 0 ? beaconLeftRef : beaconRightRef} position={[0, 3.65, 0]}>
            <octahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial
              color="#FFF6D6"
              emissive={style.beaconColor}
              emissiveIntensity={beaconGlow}
              roughness={0.28}
              flatShading
            />
          </mesh>
        </group>
      ))}

      {/* Tall Flag / Windsock Mast on Right Edge */}
      <group position={[3.35, 0.32, 5.2]}>
        <mesh position={[0, 2.3, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.12, 4.6, 5]} />
          <meshStandardMaterial color="#67462E" roughness={0.88} flatShading />
        </mesh>
        <group ref={windsockRef} position={[0, 4.35, 0]}>
          <mesh position={[0.62, -0.05, 0]} rotation={[0, 0, -Math.PI / 2 - 0.1]} castShadow>
            <coneGeometry args={[0.3, 1.25, 6]} />
            <meshStandardMaterial color={style.flagColor} roughness={0.78} flatShading />
          </mesh>
          <mesh position={[1.35, -0.12, 0]} rotation={[0, 0, -Math.PI / 2 - 0.1]} castShadow>
            <coneGeometry args={[0.2, 0.72, 6]} />
            <meshStandardMaterial color="#F7F3E9" roughness={0.78} flatShading />
          </mesh>
        </group>
      </group>

      {hovered && (
        <Html position={[0, 6.2, 4.4]} center distanceFactor={42} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-full border border-[#DFD5C0] bg-[#F7F3E9]/95 px-3 py-1 text-[11px] font-semibold text-[#3E3125] shadow-md">
            Đảo {islandIndex} · {style.label} (Nhấn để gọi tàu đang chọn)
          </div>
        </Html>
      )}
    </group>
  );
}
