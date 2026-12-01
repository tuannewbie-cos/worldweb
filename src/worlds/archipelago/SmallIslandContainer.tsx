import { useEffect, useMemo, useRef, useState } from 'react';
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

  // 2.5x floating island layered base (top grass surface cleanly at y = 1.45)
  const grassGeo = useMemo(
    () =>
      createOrganicIslandCylinder(
        SMALL_ISLAND_RADIUS,
        SMALL_ISLAND_RADIUS - 0.55,
        1.1,
        14,
        1,
        slot.index * 1.9,
        0.055,
      ),
    [slot.index],
  );
  const soilGeo = useMemo(
    () =>
      createOrganicIslandCylinder(
        SMALL_ISLAND_RADIUS - 0.65,
        SMALL_ISLAND_RADIUS - 3.0,
        2.2,
        14,
        2,
        slot.index * 1.9,
        0.07,
      ),
    [slot.index],
  );
  const rockGeo = useMemo(
    () =>
      createOrganicIslandCylinder(
        SMALL_ISLAND_RADIUS - 3.1,
        0.95,
        7.6,
        11,
        2,
        slot.index * 2.7,
        0.12,
      ),
    [slot.index],
  );

  useEffect(() => {
    return () => {
      grassGeo.dispose();
      soilGeo.dispose();
      rockGeo.dispose();
    };
  }, [grassGeo, soilGeo, rockGeo]);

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
    <group ref={groupRef} position={slot.position} rotation={[0, slot.rotationY, 0]}>
      {/* 2.5x Layered Floating Island Base (top at y = 1.45) */}
      <mesh geometry={grassGeo} position={[0, 0.9, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={themeMeta.grassColor} roughness={0.88} flatShading />
      </mesh>
      <mesh geometry={soilGeo} position={[0, -0.75, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={themeMeta.soilColor} roughness={0.92} flatShading />
      </mesh>
      <mesh geometry={rockGeo} position={[0, -5.6, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={themeMeta.rockColor} roughness={0.95} flatShading />
      </mesh>
      {/* Sculpted underside rock crags */}
      {[
        [-4.8, -4.1, 3.2, 2.6, 5.4, 0.18, 0.3],
        [4.6, -4.4, -2.8, 2.7, 5.6, -0.2, -0.26],
        [0.4, -5.2, -4.2, 2.4, 5.2, -0.25, 0.14],
      ].map(([x, y, z, r, h, rx, rz], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[rx, idx * 0.9, rz]} castShadow>
          <coneGeometry args={[r, h, 5]} />
          <meshStandardMaterial color={themeMeta.rockColor} roughness={0.95} flatShading />
        </mesh>
      ))}

      {/* Active 2.5x Civilization Theme */}
      {themeId === 'japanese' && <JapaneseTheme lampStrength={lampStrength} />}
      {themeId === 'roman' && <RomanTheme lampStrength={lampStrength} />}
      {themeId === 'hobbit' && <HobbitTheme lampStrength={lampStrength} />}
      {themeId === 'meadow' && <MeadowTheme lampStrength={lampStrength} />}

      {/* Upgraded Airship Dock facing straight toward the Central Lobby */}
      <StationDock
        islandIndex={slot.index}
        lampStrength={lampStrength}
        variant="island"
        position={[0, 1.45, 12.1]}
      />

      {/* Clickable Island Theme Signpost beside Airship Dock entrance */}
      <group
        position={[-4.2, 1.45, 10.6]}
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
        <mesh position={[0, 0.85, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.13, 1.7, 5]} />
          <meshStandardMaterial color="#6D4B32" roughness={0.88} flatShading />
        </mesh>
        <mesh position={[0, 1.62, 0]} castShadow>
          <boxGeometry args={[1.65, 0.78, 0.16]} />
          <meshStandardMaterial
            color={signHovered ? '#FFF8EB' : '#F2E7D3'}
            roughness={0.8}
            flatShading
          />
        </mesh>
        <mesh position={[0, 1.62, 0.095]}>
          <boxGeometry args={[1.28, 0.32, 0.03]} />
          <meshStandardMaterial color={themeMeta.accentColor} roughness={0.75} />
        </mesh>

        {signHovered && (
          <Html position={[0, 2.7, 0]} center distanceFactor={28} style={{ pointerEvents: 'none' }}>
            <div className="whitespace-nowrap rounded-full border border-[#DFD5C0] bg-[#F7F3E9]/95 px-3 py-1 text-[11px] font-semibold text-[#3E3125] shadow-md">
              {slot.label} · {themeMeta.name} (Nhấn để đổi theme)
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
