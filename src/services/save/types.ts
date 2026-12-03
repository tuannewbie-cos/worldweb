import type {
  AirshipTierId,
  GachaPullHistoryEntry,
  HeroEntity,
  InventoryItem,
  IslandFloorLevel,
  IslandThemeId,
  PlayerIslandId,
  WalletState,
} from '@/types/game';
import type { AirshipDockId } from '@/features/airship/types';
import type { AdminRatePresetId, RarityWeights } from '@/features/gacha/types';

export const CURRENT_SAVE_VERSION = 1 as const;

export const SAVE_STORAGE_KEY = 'worldweb_save_data';

export const PLAYER_ISLAND_IDS: readonly PlayerIslandId[] = [
  'island-1',
  'island-2',
  'island-3',
  'island-4',
];

export const VALID_ISLAND_THEMES: readonly IslandThemeId[] = [
  'japanese',
  'roman',
  'hobbit',
  'meadow',
];

export const VALID_AIRSHIP_DOCK_IDS: readonly AirshipDockId[] = [
  'lobby-1',
  'lobby-2',
  'lobby-3',
  'lobby-4',
  'island-1',
  'island-2',
  'island-3',
  'island-4',
];

export interface WorldSaveSection {
  activeWorldId: string;
  islandThemes: Record<PlayerIslandId, IslandThemeId>;
  islandFloorLevels: Record<PlayerIslandId, IslandFloorLevel>;
  timeHours: number;
  isRaining: boolean;
  isAutoOrbit: boolean;
}

export interface AirshipUnitSaveEntry {
  tier: AirshipTierId;
  dockId: AirshipDockId;
}

export interface AirshipsSaveSection {
  ships: Record<PlayerIslandId, AirshipUnitSaveEntry>;
  selectedShipId: PlayerIslandId;
  flightSpeedMultiplier: number;
}

export interface EconomySaveSection {
  wallet: WalletState;
  inventory: InventoryItem[];
}

export interface GachaAdminRatesSave {
  weights: RarityWeights;
  activePreset: AdminRatePresetId | 'custom';
}

export interface GachaSaveSection {
  heroes: HeroEntity[];
  totalPulls: number;
  recentPullHistory: GachaPullHistoryEntry[];
  adminRates: GachaAdminRatesSave;
}

export interface AudioSaveSection {
  isMusicEnabled: boolean;
  isAudioEnabled: boolean;
  audioVolume: number;
}

/**
 * Canonical 100% pure-JSON save schema for WorldWeb (Web localStorage & Day 27 Tauri PC disk).
 */
export interface WorldWebSaveData {
  saveVersion: number;
  savedAt: string;
  world: WorldSaveSection;
  airships: AirshipsSaveSection;
  economy: EconomySaveSection;
  gacha: GachaSaveSection;
  audio: AudioSaveSection;
}

export type SaveValidationResult =
  | { ok: true; data: WorldWebSaveData }
  | { ok: false; error: string };

export interface SaveStatusSnapshot {
  saveVersion: number;
  lastSavedAt: string | null;
  hasSavedData: boolean;
}
