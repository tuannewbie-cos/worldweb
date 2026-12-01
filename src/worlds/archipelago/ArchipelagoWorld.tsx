import type { InterpolatedAtmosphere } from '@/types/world';
import { useWorldStore } from '@/store/useWorldStore';
import { ISLAND_SLOTS } from './config';
import { ArchipelagoAtmosphere } from './ArchipelagoAtmosphere';
import { WinterLobbyIsland } from './lobby/WinterLobbyIsland';
import { SmallIslandContainer } from './SmallIslandContainer';

interface ArchipelagoWorldProps {
  atmosphere: InterpolatedAtmosphere;
}

export function ArchipelagoWorld({ atmosphere }: ArchipelagoWorldProps) {
  const islandThemes = useWorldStore((s) => s.islandThemes);

  return (
    <group>
      <ArchipelagoAtmosphere atmosphere={atmosphere} />

      {/* Central Winter Christmas Lobby Island at [0, 0, 0] */}
      <WinterLobbyIsland lampStrength={atmosphere.lampStrength} />

      {/* 4 Symmetrical Customizable Satellite Islands */}
      {ISLAND_SLOTS.map((slot) => (
        <SmallIslandContainer
          key={slot.id}
          slot={slot}
          themeId={islandThemes[slot.id]}
          lampStrength={atmosphere.lampStrength}
        />
      ))}
    </group>
  );
}
