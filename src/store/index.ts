import type { WorldWebSaveData } from '@/services/save/types';
import { saveManager } from '@/services/save/saveManager';

export { useWorldStore } from './useWorldStore';
export { useAirshipStore } from '@/features/airship/store/useAirshipStore';
export { useEconomyStore } from '@/features/shop/useEconomyStore';
export { useHeroStore } from '@/features/heroes/store/useHeroStore';

/**
 * Collects all core game state across World, Airships, Economy, Canon Heroes, and Audio
 * into a 100% pure-JSON snapshot via the centralized SaveManager.
 */
export function createGameSaveSnapshot(): WorldWebSaveData {
  return saveManager.collectSnapshot();
}
