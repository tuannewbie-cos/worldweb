/**
 * Core JSON-serializable game types shared across World, Airship, Shop, Canon Heroes,
 * and SaveManager / future Tauri disk persistence.
 * Strictly plain data structures — ZERO Three.js, DOM, or function references.
 */

export type PlayerIslandId = 'island-1' | 'island-2' | 'island-3' | 'island-4';

export type IslandThemeId = 'japanese' | 'roman' | 'hobbit' | 'meadow';

export type IslandFloorLevel = number;

export type AirshipTierId = 1 | 2 | 3;

export type RarityStar = 1 | 2 | 3 | 4 | 5 | 6;

export type HeroRole =
  | 'mage'
  | 'swordsman'
  | 'lancer'
  | 'archer'
  | 'assassin'
  | 'tank'
  | 'blacksmith'
  | 'support'
  | 'anomaly';

export type HeroElement = 'fire' | 'lightning' | 'physical' | 'support';

export type TalentRank = 'D' | 'C' | 'B' | 'A' | 'S' | 'EX';

export interface HeroStats {
  hp: number;
  atk: number;
  def: number;
  spd: number;
}

/**
 * Unified resource wallet shared between Shop, Hero Appraisal/Promotion, and Day 3+ loops.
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
 * Pure-JSON persisted overrides per canon Pick Me Up hero.
 */
export interface HeroPersistedEntry {
  id: string;
  currentStar: RarityStar;
  level: number;
  exp: number;
  talentRevealed: boolean;
  portraitUrl: string;
  assignedIslandId: PlayerIslandId | null;
  showOnIsland: boolean;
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
