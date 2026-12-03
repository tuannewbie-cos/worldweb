import { create } from 'zustand';
import type { PlayerIslandId } from '@/types/game';

export const AIRSHIP_DISRUPTION_MS = 10_000;
export const ISLAND_GLITCH_MS = 15_000;

const ALL_ISLANDS: readonly PlayerIslandId[] = ['island-1', 'island-2', 'island-3', 'island-4'];

interface YulnetDisruptionState {
  airshipDisruptedUntil: Record<PlayerIslandId, number>;
  islandGlitchedUntil: Record<PlayerIslandId, number>;

  disruptAirship: (target: PlayerIslandId | 'all') => void;
  glitchIsland: (islandId: PlayerIslandId) => void;
  restoreAllSystems: () => void;
}

const ZERO_TIMERS: Record<PlayerIslandId, number> = {
  'island-1': 0,
  'island-2': 0,
  'island-3': 0,
  'island-4': 0,
};

export const useYulnetDisruptionStore = create<YulnetDisruptionState>((set) => ({
  airshipDisruptedUntil: { ...ZERO_TIMERS },
  islandGlitchedUntil: { ...ZERO_TIMERS },

  disruptAirship: (target) => {
    const until = Date.now() + AIRSHIP_DISRUPTION_MS;
    set((state) => {
      if (target === 'all') {
        return {
          airshipDisruptedUntil: {
            'island-1': until,
            'island-2': until,
            'island-3': until,
            'island-4': until,
          },
        };
      }
      return {
        airshipDisruptedUntil: {
          ...state.airshipDisruptedUntil,
          [target]: until,
        },
      };
    });
  },

  glitchIsland: (islandId) => {
    const until = Date.now() + ISLAND_GLITCH_MS;
    set((state) => ({
      islandGlitchedUntil: {
        ...state.islandGlitchedUntil,
        [islandId]: until,
      },
    }));
  },

  restoreAllSystems: () =>
    set({
      airshipDisruptedUntil: { ...ZERO_TIMERS },
      islandGlitchedUntil: { ...ZERO_TIMERS },
    }),
}));

export function isAirshipDisrupted(shipId: PlayerIslandId, nowMs: number = Date.now()): boolean {
  return useYulnetDisruptionStore.getState().airshipDisruptedUntil[shipId] > nowMs;
}

export function isIslandGlitched(islandId: PlayerIslandId, nowMs: number = Date.now()): boolean {
  return useYulnetDisruptionStore.getState().islandGlitchedUntil[islandId] > nowMs;
}

export function getActiveGlitchedIslands(nowMs: number = Date.now()): PlayerIslandId[] {
  const map = useYulnetDisruptionStore.getState().islandGlitchedUntil;
  return ALL_ISLANDS.filter((id) => map[id] > nowMs);
}

export function getActiveDisruptedAirships(nowMs: number = Date.now()): PlayerIslandId[] {
  const map = useYulnetDisruptionStore.getState().airshipDisruptedUntil;
  return ALL_ISLANDS.filter((id) => map[id] > nowMs);
}
