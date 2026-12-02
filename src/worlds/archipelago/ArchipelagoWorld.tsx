import type { InterpolatedAtmosphere } from '@/types/world';
import { useWorldStore } from '@/store/useWorldStore';
import { AirshipFleet } from '@/features/airship/AirshipFleet';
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

      {/* Central 2x Pick Me Up Lobby Island at [0, 0, 0] */}
      <WinterLobbyIsland lampStrength={atmosphere.lampStrength} />

      {/* 4 Widely-Separated Player Islands (Floor-1 Walls + Enlarged Themed Docks) */}
      {ISLAND_SLOTS.map((slot) => (
        <SmallIslandContainer
          key={slot.id}
          slot={slot}
          themeId={islandThemes[slot.id]}
          lampStrength={atmosphere.lampStrength}
        />
      ))}

      {/* 4 Independent Per-Island Airships spawning at their home piers */}
      <AirshipFleet lampStrength={atmosphere.lampStrength} />
    </group>
  );
}
