import { CANON_HERO_DEFINITIONS } from '@/features/heroes/registry';
import { CURRENT_SAVE_VERSION, type WorldWebSaveData } from './types';

export function createDefaultSaveData(nowIso: string = new Date().toISOString()): WorldWebSaveData {
  return {
    saveVersion: CURRENT_SAVE_VERSION,
    savedAt: nowIso,
    world: {
      activeWorldId: 'archipelago',
      islandThemes: {
        'island-1': 'japanese',
        'island-2': 'roman',
        'island-3': 'hobbit',
        'island-4': 'meadow',
      },
      islandFloorLevels: {
        'island-1': 1,
        'island-2': 1,
        'island-3': 1,
        'island-4': 1,
      },
      timeHours: 8.25,
      isRaining: false,
      isAutoOrbit: false,
    },
    airships: {
      ships: {
        'island-1': { tier: 3, dockId: 'island-1' },
        'island-2': { tier: 2, dockId: 'island-2' },
        'island-3': { tier: 1, dockId: 'island-3' },
        'island-4': { tier: 2, dockId: 'island-4' },
      },
      selectedShipId: 'island-1',
      flightSpeedMultiplier: 1.0,
    },
    economy: {
      wallet: {
        gold: 25000,
        gems: 15000,
        materials: 0,
        food: 0,
      },
      inventory: [
        { itemId: 'talent-appraisal-stone', quantity: 5 },
        { itemId: 'star-ascension-essence', quantity: 4 },
        { itemId: 'starter-potion', quantity: 3 },
      ],
    },
    heroes: {
      roster: CANON_HERO_DEFINITIONS.map((def) => ({
        id: def.id,
        currentStar: def.baseStar,
        level: 1,
        exp: 0,
        talentRevealed: def.baseStar >= 2,
        portraitUrl: '',
        assignedIslandId: def.defaultAssignedIslandId,
        showOnIsland: def.defaultShowOnIsland,
      })),
      selectedHeroId: 'eolka',
    },
    audio: {
      isMusicEnabled: false,
      isAudioEnabled: false,
      audioVolume: 0.7,
    },
  };
}
