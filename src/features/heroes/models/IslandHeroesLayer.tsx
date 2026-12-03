import { useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type * as THREE from 'three';
import type { PlayerIslandId } from '@/types/game';
import { useWorldStore } from '@/store/useWorldStore';
import { useHeroStore } from '../store/useHeroStore';
import { ELEMENT_META } from '../talentSystem';
import type { HeroInstance } from '../types';
import { EolkaModel } from './EolkaModel';
import { NihakuModel } from './NihakuModel';
import { YulnetModel } from './YulnetModel';
import { HanIslatModel } from './HanIslatModel';
import { GenericRoleModel } from './GenericRoleModel';

interface IslandHeroActorProps {
  hero: HeroInstance;
  slotIndex: number;
  totalOnIsland: number;
}

const GROUND_Y = 1.45;
const SAFE_PATROL_RADIUS_MIN = 8.4;
const SAFE_PATROL_RADIUS_MAX = 10.9;

function HeroMeshSelector({ hero }: { hero: HeroInstance }) {
  if (hero.id === 'eolka') return <EolkaModel />;
  if (hero.id === 'nihaku') return <NihakuModel />;
  if (hero.id === 'yulnet') return <YulnetModel />;
  if (hero.id === 'han-islat') return <HanIslatModel />;
  return <GenericRoleModel hero={hero} />;
}

function IslandHeroActor({ hero, slotIndex, totalOnIsland }: IslandHeroActorProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const selectHero = useHeroStore((s) => s.selectHero);
  const setHeroHallModalOpen = useWorldStore((s) => s.setHeroHallModalOpen);

  // Distribute heroes neatly along the courtyard ring inside Floor-1 walls (avoiding dock gate at angle 0)
  const usableArc = Math.PI * 1.56;
  const startAngle = 0.44;
  const baseAngle =
    startAngle + ((slotIndex + 0.5) / Math.max(1, totalOnIsland)) * usableArc;
  const baseRadius =
    SAFE_PATROL_RADIUS_MIN + ((slotIndex % 3) / 2) * (SAFE_PATROL_RADIUS_MAX - SAFE_PATROL_RADIUS_MIN);
  const walkSpeed = 0.22 + (slotIndex % 4) * 0.04;
  const arcSwing = 0.24;

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;
    const t = state.clock.elapsedTime;
    const phase = t * walkSpeed + slotIndex * 1.7;
    const angle = baseAngle + Math.sin(phase) * arcSwing;
    const velocitySign = Math.cos(phase);
    const radius = baseRadius + Math.cos(phase * 0.5) * 0.45;

    const x = Math.sin(angle) * radius;
    const z = Math.cos(angle) * radius;
    const stepBob = Math.abs(Math.sin(t * 4.8 + slotIndex)) * 0.08 * Math.min(1, Math.abs(velocitySign) * 1.8);

    group.position.set(x, GROUND_Y + stepBob, z);
    // Face cleanly along tangent walking direction
    const tangentHeading = velocitySign >= 0 ? angle + Math.PI / 2 : angle - Math.PI / 2;
    group.rotation.y = tangentHeading;
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    selectHero(hero.id);
    setHeroHallModalOpen(true);
  };

  const elem = ELEMENT_META[hero.element];

  return (
    <group
      ref={groupRef}
      position={[Math.sin(baseAngle) * baseRadius, GROUND_Y, Math.cos(baseAngle) * baseRadius]}
      onClick={handleClick}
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
      {/* Subtle Ground Selection Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.42, 0.56, 16]} />
        <meshBasicMaterial
          color={hovered ? '#FFE8A3' : elem.color}
          transparent
          opacity={hovered ? 0.85 : 0.4}
          side={2}
          depthWrite={false}
        />
      </mesh>

      <HeroMeshSelector hero={hero} />

      {hovered && (
        <Html position={[0, 2.55, 0]} center distanceFactor={28} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-full border border-[#DFD5C0] bg-[#16141F]/92 px-2.5 py-0.5 text-[10px] font-bold text-[#F8FAFC] shadow-md">
            <span>{hero.name}</span>
            <span className="ml-1 text-[#FDE047]">{hero.currentStar}★</span>
          </div>
        </Html>
      )}
    </group>
  );
}

interface IslandHeroesLayerProps {
  islandId: PlayerIslandId;
}

/**
 * Renders all canon heroes deployed on a given Player Island inside its Floor-1 perimeter wall.
 */
export function IslandHeroesLayer({ islandId }: IslandHeroesLayerProps) {
  const heroes = useHeroStore((s) => s.heroes);
  const deployed = heroes.filter((h) => h.showOnIsland && h.assignedIslandId === islandId);

  if (deployed.length === 0) return null;

  return (
    <group>
      {deployed.map((hero, idx) => (
        <IslandHeroActor
          key={hero.id}
          hero={hero}
          slotIndex={idx}
          totalOnIsland={deployed.length}
        />
      ))}
    </group>
  );
}
