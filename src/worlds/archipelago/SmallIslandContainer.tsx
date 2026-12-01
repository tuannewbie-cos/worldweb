import { useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type * as THREE from 'three';
import type { SmallIslandThemeId } from '@/types/world';
import { useWorldStore } from '@/store/useWorldStore';
import { type IslandSlotConfig, SMALL_ISLAND_RADIUS, getThemeMeta } from './config';
import { StationDock } from './StationDock';
import { createOrganicIslandCylinder } from './themes/islandGeometry';
import { JapaneseTheme } from './themes/JapaneseTheme';
import { RomanTheme } from './themes/RomanTheme';
import { HobbitTheme } from './themes/HobbitTheme';
import { MeadowTheme } from './themes/MeadowTheme';

interface SmallIslandContainerProps {
  slot: IslandSlotConfig;
  themeId: SmallIslandThemeId;
  lampStrength: number;
}

export function SmallIslandContainer({ slot, themeId, lampStrength }: SmallIslandContainerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [signHovered, setSignHovered] = useState(false);
  const setThemePanelOpen = useWorldStore((s) => s.setThemePanelOpen);

  const themeMeta = getThemeMeta(themeId);

  const grassGeo = useMemo(
    () =>
      createOrganicIslandCylinder(
        SMALL_ISLAND_RADIUS,
        SMALL_ISLAND_RADIUS - 0.25,
        0.48,
        11,
        1,
        slot.index * 1.9,
        0.07,
      ),
    [slot.index],
  );
  const soilGeo = useMemo(
    () =>
      createOrganicIslandCylinder(
        SMALL_ISLAND_RADIUS - 0.3,
        SMALL_ISLAND_RADIUS - 1.3,
        0.95,
        11,
        2,
        slot.index * 1.9,
        0.08,
      ),
    [slot.index],
  );
  const rockGeo = useMemo(
    () =>
      createOrganicIslandCylinder(
        SMALL_ISLAND_RADIUS - 1.35,
        0.42,
        3.2,
        9,
        2,
        slot.index * 2.7,
        0.13,
      ),
    [slot.index],
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.position.y =
      slot.position[1] + Math.sin(t * slot.bobSpeed + slot.bobPhase) * slot.bobAmplitude;
  });

  const handleOpenThemePicker = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    setThemePanelOpen(true, slot.id);
  };

  return (
    <group
      ref={groupRef}
      position={slot.position}
      rotation={[0, slot.rotationY, 0]}
    >
      {/* Floating Small Island Layered Base (top grass sits at y = 0.72) */}
      <mesh geometry={grassGeo} position={[0, 0.48, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={themeMeta.grassColor} roughness={0.88} flatShading />
      </mesh>
      <mesh geometry={soilGeo} position={[0, -0.22, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={themeMeta.soilColor} roughness={0.92} flatShading />
      </mesh>
      <mesh geometry={rockGeo} position={[0, -2.25, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={themeMeta.rockColor} roughness={0.95} flatShading />
      </mesh>
      {/* Underside sculpted rock crags */}
      <mesh position={[-1.95, -1.7, 1.3]} rotation={[0.18, 0.5, 0.32]} castShadow>
        <coneGeometry args={[1.05, 2.2, 5]} />
        <meshStandardMaterial color={themeMeta.rockColor} roughness={0.95} flatShading />
      </mesh>
      <mesh position={[1.85, -1.85, -1.2]} rotation={[-0.2, 0.3, -0.28]} castShadow>
        <coneGeometry args={[1.1, 2.3, 5]} />
        <meshStandardMaterial color={themeMeta.rockColor} roughness={0.95} flatShading />
      </mesh>

      {/* Active Customizable Theme Scenery */}
      {themeId === 'japanese' && <JapaneseTheme lampStrength={lampStrength} />}
      {themeId === 'roman' && <RomanTheme lampStrength={lampStrength} />}
      {themeId === 'hobbit' && <HobbitTheme lampStrength={lampStrength} />}
      {themeId === 'meadow' && <MeadowTheme lampStrength={lampStrength} />}

      {/* Station Dock at front edge facing straight toward the Central Lobby */}
      <StationDock islandIndex={slot.index} lampStrength={lampStrength} />

      {/* Clickable Island Nameplate Signpost to customize this island's theme */}
      <group
        position={[-1.95, 0.72, 4.1]}
        rotation={[0, 0.35, 0]}
        onClick={handleOpenThemePicker}
        onPointerOver={(e) => {
          e.stopPropagation();
          setSignHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setSignHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.07, 0.84, 5]} />
          <meshStandardMaterial color="#6D4B32" roughness={0.88} flatShading />
        </mesh>
        <mesh position={[0, 0.82, 0]} castShadow>
          <boxGeometry args={[0.88, 0.42, 0.09]} />
          <meshStandardMaterial
            color={signHovered ? '#FFF8EB' : '#F2E7D3'}
            roughness={0.8}
            flatShading
          />
        </mesh>
        <mesh position={[0, 0.82, 0.055]}>
          <boxGeometry args={[0.68, 0.16, 0.02]} />
          <meshStandardMaterial color={themeMeta.accentColor} roughness={0.75} />
        </mesh>

        {signHovered && (
          <Html position={[0, 1.45, 0]} center distanceFactor={16} style={{ pointerEvents: 'none' }}>
            <div className="whitespace-nowrap rounded-full border border-[#DFD5C0] bg-[#F7F3E9]/95 px-3 py-1 text-[11px] font-semibold text-[#3E3125] shadow-md">
              {slot.label} · {themeMeta.name} (Nhấn để đổi theme)
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
