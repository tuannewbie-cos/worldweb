import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type * as THREE from 'three';
import type { SmallIslandThemeId } from '@/types/world';
import { useWorldStore } from '@/store/useWorldStore';
import { type IslandSlotConfig, SMALL_ISLAND_RADIUS, getThemeMeta } from './config';
import { IslandFloorWall } from './walls/IslandFloorWall';
import { IslandThemedDock } from './docks/IslandThemedDock';
import { IslandGlitchOverlay } from './IslandGlitchOverlay';
import { IslandHeroesLayer } from '@/features/heroes/models/IslandHeroesLayer';
import { isIslandGlitched, useYulnetDisruptionStore } from '@/features/heroes/yulnetDisruption';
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
  const progress = useWorldStore((s) => s.islandProgress[slot.id]);
  const glitchedUntil = useYulnetDisruptionStore((s) => s.islandGlitchedUntil[slot.id]);
  const [glitchActive, setGlitchActive] = useState(false);

  useEffect(() => {
    const rem = glitchedUntil - Date.now();
    if (rem <= 0) {
      setGlitchActive(false);
      return;
    }
    setGlitchActive(true);
    const timer = window.setTimeout(() => setGlitchActive(false), rem + 40);
    return () => window.clearTimeout(timer);
  }, [glitchedUntil]);

  const themeMeta = getThemeMeta(themeId);

  // Expanded floating island layered base (r = 15.4, top grass surface cleanly at y = 1.45)
  const grassGeo = useMemo(
    () =>
      createOrganicIslandCylinder(
        SMALL_ISLAND_RADIUS,
        SMALL_ISLAND_RADIUS - 0.65,
        1.15,
        16,
        1,
        slot.index * 1.9,
        0.04,
      ),
    [slot.index],
  );
  const soilGeo = useMemo(
    () =>
      createOrganicIslandCylinder(
        SMALL_ISLAND_RADIUS - 0.75,
        SMALL_ISLAND_RADIUS - 3.6,
        2.5,
        16,
        2,
        slot.index * 1.9,
        0.06,
      ),
    [slot.index],
  );
  const rockGeo = useMemo(
    () =>
      createOrganicIslandCylinder(
        SMALL_ISLAND_RADIUS - 3.7,
        1.1,
        9.0,
        12,
        2,
        slot.index * 2.7,
        0.11,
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
    const glitched = isIslandGlitched(slot.id);
    const tremorX = glitched ? Math.sin(t * 48 + slot.index) * 0.22 : 0;
    const tremorZ = glitched ? Math.cos(t * 42 + slot.index) * 0.22 : 0;
    groupRef.current.position.set(
      slot.position[0] + tremorX,
      slot.position[1] + Math.sin(t * slot.bobSpeed + slot.bobPhase) * slot.bobAmplitude,
      slot.position[2] + tremorZ,
    );
  });

  const handleOpenThemePicker = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    setThemePanelOpen(true, slot.id);
  };

  return (
    <group ref={groupRef} position={slot.position} rotation={[0, slot.rotationY, 0]}>
      {/* Layered Floating Island Base (top at y = 1.45) */}
      <mesh geometry={grassGeo} position={[0, 0.88, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={themeMeta.grassColor} roughness={0.88} flatShading />
      </mesh>
      <mesh geometry={soilGeo} position={[0, -0.92, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={themeMeta.soilColor} roughness={0.92} flatShading />
      </mesh>
      <mesh geometry={rockGeo} position={[0, -6.6, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={themeMeta.rockColor} roughness={0.95} flatShading />
      </mesh>
      {/* Sculpted underside rock crags */}
      {[
        [-5.6, -4.8, 3.8, 3.0, 6.2, 0.18, 0.3],
        [5.4, -5.0, -3.4, 3.1, 6.5, -0.2, -0.26],
        [0.4, -5.9, -5.0, 2.8, 5.8, -0.25, 0.14],
      ].map(([x, y, z, r, h, rx, rz], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[rx, idx * 0.9, rz]} castShadow>
          <coneGeometry args={[r, h, 5]} />
          <meshStandardMaterial color={themeMeta.rockColor} roughness={0.95} flatShading />
        </mesh>
      ))}

      {/* Floor-1 Perimeter Fortification Wall (Theme-Adaptive, ready for Floor 2+ stacking) */}
      <IslandFloorWall
        themeId={themeId}
        floorLevel={progress.floorLevel}
        lampStrength={lampStrength}
      />

      {/* Active Civilization Theme inside Floor-1 Walls */}
      {themeId === 'japanese' && <JapaneseTheme lampStrength={lampStrength} />}
      {themeId === 'roman' && <RomanTheme lampStrength={lampStrength} />}
      {themeId === 'hobbit' && <HobbitTheme lampStrength={lampStrength} />}
      {themeId === 'meadow' && <MeadowTheme lampStrength={lampStrength} />}

      {/* 3D Low-Poly Canon Pick Me Up Heroes patrolling inside Floor-1 Walls */}
      <IslandHeroesLayer islandId={slot.id} />

      {/* Yulnet Sid Island System Glitch 3D Overlay (15s) */}
      <IslandGlitchOverlay active={glitchActive} />

      {/* Enlarged Theme-Specific Airship Dock facing straight toward the Central Lobby */}
      <IslandThemedDock
        slotId={slot.id}
        islandIndex={slot.index}
        themeId={themeId}
        lampStrength={lampStrength}
        position={[0, 1.45, 14.2]}
      />

      {/* Clickable Island Theme Signpost beside Airship Dock Gate */}
      <group
        position={[-6.5, 1.45, 11.1]}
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
        <mesh position={[0, 0.95, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.16, 1.9, 5]} />
          <meshStandardMaterial color="#6D4B32" roughness={0.88} flatShading />
        </mesh>
        <mesh position={[0, 1.82, 0]} castShadow>
          <boxGeometry args={[1.95, 0.88, 0.18]} />
          <meshStandardMaterial
            color={signHovered ? '#FFF8EB' : '#F2E7D3'}
            roughness={0.8}
            flatShading
          />
        </mesh>
        <mesh position={[0, 1.82, 0.11]}>
          <boxGeometry args={[1.52, 0.36, 0.03]} />
          <meshStandardMaterial color={themeMeta.accentColor} roughness={0.75} />
        </mesh>

        {signHovered && (
          <Html position={[0, 3.0, 0]} center distanceFactor={36} style={{ pointerEvents: 'none' }}>
            <div className="whitespace-nowrap rounded-full border border-[#DFD5C0] bg-[#F7F3E9]/95 px-3 py-1 text-[11px] font-semibold text-[#3E3125] shadow-md">
              {progress.ownerLabel} · Tầng {progress.floorLevel} · {themeMeta.name} (Nhấn đổi theme)
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
