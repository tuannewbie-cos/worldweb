/**
 * Core JSON-serializable game types shared across World, Airship, Shop, Gacha,
 * and future SaveManager (Day 2) / Resource Loop (Day 3) / 3D Heroes (Day 5).
 * Strictly plain data structures — ZERO Three.js, DOM, or function references.
 */

export type PlayerIslandId = 'island-1' | 'island-2' | 'island-3' | 'island-4';

export type IslandThemeId = 'japanese' | 'roman' | 'hobbit' | 'meadow';

export type IslandFloorLevel = number;

export type AirshipTierId = 1 | 2 | 3;

export type RarityStar = 1 | 2 | 3 | 4 | 5 | 6;

export type HeroRole = 'Chiến binh' | 'Pháp sư' | 'Cung thủ' | 'Hỗ trợ' | 'Đỡ đòn';

export interface HeroStats {
  atk: number;
  hp: number;
  def: number;
}

/**
 * Unified resource wallet shared between Shop, Gacha, and Day 3+ resource loops.
 */
export interface WalletState {
  gold: number;
  gems: number;
  materials: number;
  food: number;
}

export interface InventoryItem {
  itemId: string;
  quantity: number;
}

/**
 * Unique summoned hero instance ready for 3D island spawning (Day 5) & leveling (Day 6).
 */
export interface HeroEntity {
  instanceId: string;
  templateId: string;
  name: string;
  title: string;
  stars: RarityStar;
  role: HeroRole;
  stats: HeroStats;
  level: number;
  exp: number;
  assignedIslandId: PlayerIslandId;
  obtainedAt: number;
}

export interface GachaPullHistoryEntry {
  pulledAt: number;
  count: 1 | 10;
  highestStar: RarityStar;
  heroIds: string[];
}

export interface PlayerIslandSnapshot {
  id: PlayerIslandId;
  ownerLabel: string;
  themeId: IslandThemeId;
  floorLevel: IslandFloorLevel;
}

export interface AirshipSnapshot {
  id: PlayerIslandId;
  tier: AirshipTierId;
  dockId: string;
}

/**
 * Canonical pure-JSON save payload consumed by Day 2 SaveManager and Day 26 Tauri storage.
 */
export interface GameSaveSnapshot {
  version: 1;
  savedAt: number;
  activeWorldId: string;
  timeHours: number;
  islands: PlayerIslandSnapshot[];
  airships: AirshipSnapshot[];
  flightSpeedMultiplier: number;
  wallet: WalletState;
  inventory: InventoryItem[];
  heroes: HeroEntity[];
  totalPulls: number;
}
