import { useMemo } from 'react';
import * as THREE from 'three';
import type { SmallIslandThemeId } from '@/types/world';
import { SMALL_ISLAND_WALL_RADIUS } from '../config';
import { InstancedPropGroup, type InstanceTransform } from '../themes/InstancedGroups';

interface IslandFloorWallProps {
  themeId: SmallIslandThemeId;
  floorLevel: number;
  lampStrength: number;
}

interface WallPalette {
  baseStone: string;
  upperWall: string;
  trimAccent: string;
  roofCap: string;
  towerBody: string;
  gateAccent: string;
  lanternEmissive: string;
  wallHeight: number;
  isLowWall: boolean;
}

const WALL_PALETTES: Record<SmallIslandThemeId, WallPalette> = {
  japanese: {
    baseStone: '#797E86',
    upperWall: '#F4F0E8',
    trimAccent: '#C94C3D',
    roofCap: '#3E6B6B',
    towerBody: '#F1ECE2',
    gateAccent: '#C94335',
    lanternEmissive: '#FFAA48',
    wallHeight: 2.35,
    isLowWall: false,
  },
  roman: {
    baseStone: '#D5CFC3',
    upperWall: '#EFEAE1',
    trimAccent: '#C55A47',
    roofCap: '#B95442',
    towerBody: '#EBE5DB',
    gateAccent: '#C55A47',
    lanternEmissive: '#FFB552',
    wallHeight: 2.55,
    isLowWall: false,
  },
  hobbit: {
    baseStone: '#8E8273',
    upperWall: '#7E5A3B',
    trimAccent: '#5B8F45',
    roofCap: '#659949',
    towerBody: '#95704A',
    gateAccent: '#6B482C',
    lanternEmissive: '#FFBE58',
    wallHeight: 1.55,
    isLowWall: true,
  },
  meadow: {
    baseStone: '#CFC7B8',
    upperWall: '#E8DFCF',
    trimAccent: '#7CA382',
    roofCap: '#D49A6A',
    towerBody: '#EFE7D8',
    gateAccent: '#86AE8A',
    lanternEmissive: '#FFC366',
    wallHeight: 1.75,
    isLowWall: true,
  },
};

const SEGMENT_COUNT = 26;
const GATE_HALF_ANGLE = 0.36;
const TOWER_ANGLES = [0.74, -0.74, 2.28, -2.28];
const MEADOW_SLUICE_ANGLE = 1.14;

/**
 * Floor-1 Perimeter Fortification Wall wrapping each Player Island cleanly at r = 14.3,
 * leaving a grand gate opening facing +Z onto the enlarged Airship Dock.
 * Uses InstancedMesh for repeated segments, battlements, and posts for high FPS.
 * Structured around `floorLevel` so Floor 2 / Floor 3 can be stacked later.
 */
export function IslandFloorWall({ themeId, floorLevel, lampStrength }: IslandFloorWallProps) {
  const palette = WALL_PALETTES[themeId];
  const r = SMALL_ISLAND_WALL_RADIUS;
  const baseY = 1.45;
  const segArc = (Math.PI * 2 * r) / SEGMENT_COUNT;
  const segLen = segArc * 1.03;

  // Compute all wall segment angles excluding the dock gate opening and Meadow waterfall sluice
  const wallAngles = useMemo(() => {
    const list: number[] = [];
    for (let i = 0; i < SEGMENT_COUNT; i += 1) {
      const raw = (i / SEGMENT_COUNT) * Math.PI * 2;
      const angle = raw > Math.PI ? raw - Math.PI * 2 : raw;
      if (Math.abs(angle) < GATE_HALF_ANGLE) continue;
      if (themeId === 'meadow' && Math.abs(angle - MEADOW_SLUICE_ANGLE) < 0.16) continue;
      list.push(angle);
    }
    return list;
  }, [themeId]);

  // Geometries freshly memoized per theme so InstancedPropGroup can cleanly dispose on theme swap
  const baseGeo = useMemo(
    () => new THREE.BoxGeometry(segLen, palette.isLowWall ? 0.9 : 1.05, 0.92),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [themeId, segLen],
  );
  const upperGeo = useMemo(
    () => new THREE.BoxGeometry(segLen * 0.98, palette.isLowWall ? 0.65 : 1.35, 0.66),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [themeId, segLen],
  );
  const capGeo = useMemo(
    () =>
      palette.isLowWall
        ? new THREE.BoxGeometry(segLen * 1.02, 0.26, 0.86)
        : new THREE.BoxGeometry(segLen * 1.04, 0.34, 0.96),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [themeId, segLen],
  );
  const merlonGeo = useMemo(
    () =>
      palette.isLowWall
        ? new THREE.CylinderGeometry(0.18, 0.22, 1.35, 6)
        : new THREE.BoxGeometry(0.68, 0.56, 0.78),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [themeId],
  );

  const { baseItems, upperItems, capItems, merlonItems } = useMemo(() => {
    const base: InstanceTransform[] = [];
    const upper: InstanceTransform[] = [];
    const cap: InstanceTransform[] = [];
    const merlons: InstanceTransform[] = [];

    const baseH = palette.isLowWall ? 0.9 : 1.05;
    const upperH = palette.isLowWall ? 0.65 : 1.35;

    wallAngles.forEach((angle) => {
      const x = Math.sin(angle) * r;
      const z = Math.cos(angle) * r;
      const rotY = angle;

      base.push({ position: [x, baseY + baseH * 0.5, z], rotation: [0, rotY, 0] });
      upper.push({
        position: [x, baseY + baseH + upperH * 0.48, z],
        rotation: [0, rotY, 0],
      });
      cap.push({
        position: [x, baseY + baseH + upperH + 0.14, z],
        rotation: [0, rotY, 0],
      });

      // Add 2 merlons / timber posts per wall bay (skipping corners occupied by watchtowers)
      const nearTower = TOWER_ANGLES.some((ta) => Math.abs(angle - ta) < 0.18);
      if (!nearTower) {
        [-0.85, 0.85].forEach((offset) => {
          const mx = x + Math.cos(angle) * offset;
          const mz = z - Math.sin(angle) * offset;
          const my = palette.isLowWall
            ? baseY + baseH + 0.35
            : baseY + baseH + upperH + 0.48;
          merlons.push({ position: [mx, my, mz], rotation: [0, rotY, 0] });
        });
      }
    });

    return { baseItems: base, upperItems: upper, capItems: cap, merlonItems: merlons };
  }, [wallAngles, r, palette.isLowWall]);

  const glowIntensity = 0.55 + lampStrength * 2.3;
  const gateHalfW = Math.sin(GATE_HALF_ANGLE) * r;
  const gateZ = Math.cos(GATE_HALF_ANGLE) * r;

  return (
    <group name={`island-floor-${floorLevel}-wall`}>
      {/* Instanced Floor-1 Curtain Wall Courses */}
      <InstancedPropGroup geometry={baseGeo} items={baseItems} color={palette.baseStone} />
      <InstancedPropGroup geometry={upperGeo} items={upperItems} color={palette.upperWall} />
      <InstancedPropGroup geometry={capGeo} items={capItems} color={palette.roofCap} />
      <InstancedPropGroup
        geometry={merlonGeo}
        items={merlonItems}
        color={palette.isLowWall ? palette.upperWall : palette.trimAccent}
      />

      {/* Graceful Stone Water-Sluice Arch Bridge for Meadow Waterfall Outflow */}
      {themeId === 'meadow' && (
        <group
          position={[
            Math.sin(MEADOW_SLUICE_ANGLE) * r,
            baseY,
            Math.cos(MEADOW_SLUICE_ANGLE) * r,
          ]}
          rotation={[0, MEADOW_SLUICE_ANGLE, 0]}
        >
          {[-1.65, 1.65].map((px, idx) => (
            <mesh key={idx} position={[px, 0.85, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.75, 1.7, 1.05]} />
              <meshStandardMaterial color={palette.baseStone} roughness={0.9} flatShading />
            </mesh>
          ))}
          <mesh position={[0, 1.68, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.1, 0.32, 0.96]} />
            <meshStandardMaterial color={palette.roofCap} roughness={0.84} flatShading />
          </mesh>
        </group>
      )}

      {/* 4 Theme-Matched Corner Watchtowers */}
      {TOWER_ANGLES.map((angle, idx) => {
        const tx = Math.sin(angle) * r;
        const tz = Math.cos(angle) * r;
        return (
          <group key={idx} position={[tx, baseY, tz]} rotation={[0, angle, 0]}>
            {/* Stone tower plinth */}
            <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.35, 1.5, 2.35]} />
              <meshStandardMaterial color={palette.baseStone} roughness={0.9} flatShading />
            </mesh>
            {/* Upper watchtower body */}
            <mesh position={[0, 2.45, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.95, 2.0, 1.95]} />
              <meshStandardMaterial color={palette.towerBody} roughness={0.85} flatShading />
            </mesh>
            {/* Accent collar */}
            <mesh position={[0, 3.45, 0]} castShadow>
              <boxGeometry args={[2.22, 0.24, 2.22]} />
              <meshStandardMaterial color={palette.trimAccent} roughness={0.78} flatShading />
            </mesh>
            {/* Glowing tower window */}
            <mesh position={[0, 2.55, 1.0]}>
              <boxGeometry args={[0.52, 0.72, 0.08]} />
              <meshStandardMaterial
                color="#FFF3D1"
                emissive={palette.lanternEmissive}
                emissiveIntensity={glowIntensity}
                roughness={0.35}
              />
            </mesh>
            {/* Themed roof */}
            {themeId === 'hobbit' ? (
              <mesh position={[0, 4.1, 0]} castShadow>
                <sphereGeometry args={[1.38, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                <meshStandardMaterial color={palette.roofCap} roughness={0.84} flatShading />
              </mesh>
            ) : (
              <mesh position={[0, 4.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
                <coneGeometry args={[1.95, 1.85, 4]} />
                <meshStandardMaterial color={palette.roofCap} roughness={0.8} flatShading />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Grand Main Gatehouse Opening Directly onto the Enlarged Airship Dock */}
      <group position={[0, baseY, gateZ]}>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * (gateHalfW - 0.55), 0, 0]}>
            {/* Gate pylon stone base */}
            <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.65, 2.3, 1.85]} />
              <meshStandardMaterial color={palette.baseStone} roughness={0.9} flatShading />
            </mesh>
            {/* Upper gate tower */}
            <mesh position={[0, 3.05, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.4, 1.7, 1.55]} />
              <meshStandardMaterial color={palette.towerBody} roughness={0.85} flatShading />
            </mesh>
            {/* Glowing gatehouse beacon lantern */}
            <mesh position={[0, 3.15, 0.88]}>
              <octahedronGeometry args={[0.26, 0]} />
              <meshStandardMaterial
                color="#FFF5D6"
                emissive={palette.lanternEmissive}
                emissiveIntensity={glowIntensity}
                roughness={0.3}
                flatShading
              />
            </mesh>
            {/* Mini cap roof */}
            <mesh position={[0, 4.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[1.35, 1.2, 4]} />
              <meshStandardMaterial color={palette.roofCap} roughness={0.8} flatShading />
            </mesh>
          </group>
        ))}

        {/* Overhead Gatehouse Lintel / Arch Beam connecting both gate pylons */}
        <mesh position={[0, 3.75, 0]} castShadow>
          <boxGeometry args={[gateHalfW * 2 - 0.8, 0.45, 0.72]} />
          <meshStandardMaterial color={palette.gateAccent} roughness={0.78} flatShading />
        </mesh>
        {themeId === 'japanese' && (
          <mesh position={[0, 4.22, 0]} castShadow>
            <boxGeometry args={[gateHalfW * 2 + 0.5, 0.28, 0.92]} />
            <meshStandardMaterial color={palette.roofCap} roughness={0.78} flatShading />
          </mesh>
        )}
        {themeId === 'roman' && (
          <mesh position={[0, 4.25, 0]} castShadow>
            <boxGeometry args={[gateHalfW * 2 - 1.4, 0.48, 0.9]} />
            <meshStandardMaterial color="#EFEAE1" roughness={0.82} flatShading />
          </mesh>
        )}
      </group>
    </group>
  );
}
