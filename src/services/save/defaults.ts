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
        { itemId: 'summon-ticket-normal', quantity: 5 },
        { itemId: 'summon-ticket-premium', quantity: 10 },
        { itemId: 'starter-potion', quantity: 3 },
      ],
    },
    gacha: {
      heroes: [],
      totalPulls: 0,
      recentPullHistory: [],
      adminRates: {
        weights: { 1: 45, 2: 30, 3: 15, 4: 7, 5: 2.5, 6: 0.5 },
        activePreset: 'hardcore',
      },
    },
    audio: {
      isMusicEnabled: false,
      isAudioEnabled: false,
      audioVolume: 0.7,
    },
  };
}
