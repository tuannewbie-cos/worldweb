import type { InterpolatedAtmosphere } from '@/types/world';
import { useWorldStore } from '@/store/useWorldStore';
import { AirshipActor } from '@/features/airship/AirshipActor';
import { ISLAND_SLOTS } from './config';
import { ArchipelagoAtmosphere } from './ArchipelagoAtmosphere';
import { WinterLobbyIsland } from './lobby/WinterLobbyIsland';
import { SmallIslandContainer } from './SmallIslandContainer';

interface ArchipelagoWorldProps {
  atmosphere: InterpolatedAtmosphere;
  isRaining: boolean;
}

export function ArchipelagoWorld({ atmosphere, isRaining }: ArchipelagoWorldProps) {
  const islandThemes = useWorldStore((s) => s.islandThemes);

  return (
    <group>
      <ArchipelagoAtmosphere atmosphere={atmosphere} isRaining={isRaining} />

      {/* Central 2.5x Winter Christmas Lobby Island at [0, 0, 0] */}
      <WinterLobbyIsland lampStrength={atmosphere.lampStrength} />

      {/* 4 Symmetrical 2.5x Customizable Satellite Islands */}
      {ISLAND_SLOTS.map((slot) => (
        <SmallIslandContainer
          key={slot.id}
          slot={slot}
          themeId={islandThemes[slot.id]}
          lampStrength={atmosphere.lampStrength}
        />
      ))}

      {/* 3-Tier Pick Me Up Inspired Evolving Airship Actor */}
      <AirshipActor lampStrength={atmosphere.lampStrength} />
    </group>
  );
}
