import type { GameSaveSnapshot, PlayerIslandId } from '@/types/game';
import { useWorldStore } from './useWorldStore';
import { useAirshipStore } from '@/features/airship/store/useAirshipStore';
import { useEconomyStore } from '@/features/shop/useEconomyStore';
import { useGachaStore } from '@/features/gacha/useGachaStore';

export { useWorldStore } from './useWorldStore';
export { useAirshipStore } from '@/features/airship/store/useAirshipStore';
export { useEconomyStore } from '@/features/shop/useEconomyStore';
export { useGachaStore } from '@/features/gacha/useGachaStore';

const PLAYER_ISLAND_IDS: readonly PlayerIslandId[] = [
  'island-1',
  'island-2',
  'island-3',
  'island-4',
];

/**
 * Collects all core game state across World, Airships, Economy, and Heroes
 * into a 100% pure-JSON snapshot ready for Day 2 SaveManager and Day 26 Tauri disk persistence.
 */
export function createGameSaveSnapshot(): GameSaveSnapshot {
  const world = useWorldStore.getState();
  const airship = useAirshipStore.getState();
  const economy = useEconomyStore.getState();
  const gacha = useGachaStore.getState();

  return {
    version: 1,
    savedAt: Date.now(),
    activeWorldId: world.activeWorldId,
    timeHours: world.timeHours,
    islands: PLAYER_ISLAND_IDS.map((id) => ({
      id,
      ownerLabel: world.islandProgress[id].ownerLabel,
      themeId: world.islandThemes[id],
      floorLevel: world.islandProgress[id].floorLevel,
    })),
    airships: PLAYER_ISLAND_IDS.map((id) => {
      const unit = airship.ships[id];
      const dockId = unit.flight.status === 'docked' ? unit.flight.dockId : unit.flight.toDockId;
      return {
        id,
        tier: unit.tier,
        dockId,
      };
    }),
    flightSpeedMultiplier: airship.flightSpeedMultiplier,
    wallet: { ...economy.wallet },
    inventory: economy.inventory.map((item) => ({ ...item })),
    heroes: gacha.heroes.map((hero) => ({
      ...hero,
      stats: { ...hero.stats },
    })),
    totalPulls: gacha.totalPulls,
  };
}
