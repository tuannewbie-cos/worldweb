import type {
  AirshipTierId,
  HeroPersistedEntry,
  InventoryItem,
  IslandThemeId,
  PlayerIslandId,
  RarityStar,
} from '@/types/game';
import type { AirshipDockId } from '@/features/airship/types';
import { CANON_HERO_DEFINITIONS } from '@/features/heroes/registry';
import { getMaxStarCap } from '@/features/heroes/talentSystem';
import { createDefaultSaveData } from './defaults';
import {
  CURRENT_SAVE_VERSION,
  PLAYER_ISLAND_IDS,
  VALID_AIRSHIP_DOCK_IDS,
  VALID_ISLAND_THEMES,
  type AirshipsSaveSection,
  type AudioSaveSection,
  type EconomySaveSection,
  type HeroesSaveSection,
  type SaveValidationResult,
  type WorldSaveSection,
  type WorldWebSaveData,
} from './types';

export { createDefaultSaveData };

const VALID_WORLD_IDS = new Set(['archipelago', 'island-meadow']);
const DEPRECATED_GACHA_ITEMS = new Set([
  'summon-ticket-normal',
  'summon-ticket-premium',
  'summon-pack-10',
]);

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isIslandId = (v: unknown): v is PlayerIslandId =>
  typeof v === 'string' && PLAYER_ISLAND_IDS.includes(v as PlayerIslandId);
const isThemeId = (v: unknown): v is IslandThemeId =>
  typeof v === 'string' && VALID_ISLAND_THEMES.includes(v as IslandThemeId);
const isTierId = (v: unknown): v is AirshipTierId => v === 1 || v === 2 || v === 3;
const isDockId = (v: unknown): v is AirshipDockId =>
  typeof v === 'string' && VALID_AIRSHIP_DOCK_IDS.includes(v as AirshipDockId);
const isStar = (v: unknown): v is RarityStar =>
  v === 1 || v === 2 || v === 3 || v === 4 || v === 5 || v === 6;
const nonNegInt = (v: unknown, fb: number): number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : fb;

function sanitizeWorld(raw: unknown, fb: WorldSaveSection): WorldSaveSection {
  if (!isRecord(raw)) return fb;
  const t = isRecord(raw.islandThemes) ? raw.islandThemes : {};
  const f = isRecord(raw.islandFloorLevels) ? raw.islandFloorLevels : {};
  const time =
    typeof raw.timeHours === 'number' && Number.isFinite(raw.timeHours)
      ? ((raw.timeHours % 24) + 24) % 24
      : fb.timeHours;

  return {
    activeWorldId:
      typeof raw.activeWorldId === 'string' && VALID_WORLD_IDS.has(raw.activeWorldId)
        ? raw.activeWorldId
        : fb.activeWorldId,
    islandThemes: {
      'island-1': isThemeId(t['island-1']) ? t['island-1'] : fb.islandThemes['island-1'],
      'island-2': isThemeId(t['island-2']) ? t['island-2'] : fb.islandThemes['island-2'],
      'island-3': isThemeId(t['island-3']) ? t['island-3'] : fb.islandThemes['island-3'],
      'island-4': isThemeId(t['island-4']) ? t['island-4'] : fb.islandThemes['island-4'],
    },
    islandFloorLevels: {
      'island-1': Math.max(1, nonNegInt(f['island-1'], fb.islandFloorLevels['island-1'])),
      'island-2': Math.max(1, nonNegInt(f['island-2'], fb.islandFloorLevels['island-2'])),
      'island-3': Math.max(1, nonNegInt(f['island-3'], fb.islandFloorLevels['island-3'])),
      'island-4': Math.max(1, nonNegInt(f['island-4'], fb.islandFloorLevels['island-4'])),
    },
    timeHours: time,
    isRaining: typeof raw.isRaining === 'boolean' ? raw.isRaining : fb.isRaining,
    isAutoOrbit: typeof raw.isAutoOrbit === 'boolean' ? raw.isAutoOrbit : fb.isAutoOrbit,
  };
}

function sanitizeAirships(raw: unknown, fb: AirshipsSaveSection): AirshipsSaveSection {
  if (!isRecord(raw)) return fb;
  const sRaw = isRecord(raw.ships) ? raw.ships : {};
  const ships: AirshipsSaveSection['ships'] = {
    'island-1': { ...fb.ships['island-1'] },
    'island-2': { ...fb.ships['island-2'] },
    'island-3': { ...fb.ships['island-3'] },
    'island-4': { ...fb.ships['island-4'] },
  };
  for (const id of PLAYER_ISLAND_IDS) {
    const entry = sRaw[id];
    if (isRecord(entry)) {
      ships[id] = {
        tier: isTierId(entry.tier) ? entry.tier : fb.ships[id].tier,
        dockId: isDockId(entry.dockId) ? entry.dockId : id,
      };
    }
  }
  const spd = raw.flightSpeedMultiplier;
  return {
    ships,
    selectedShipId: isIslandId(raw.selectedShipId) ? raw.selectedShipId : fb.selectedShipId,
    flightSpeedMultiplier:
      typeof spd === 'number' && Number.isFinite(spd)
        ? Number(Math.max(0.25, Math.min(5.0, spd)).toFixed(2))
        : fb.flightSpeedMultiplier,
  };
}

function sanitizeEconomy(
  raw: unknown,
  fb: EconomySaveSection,
  migratedFromV1: boolean,
): EconomySaveSection {
  if (!isRecord(raw)) return fb;
  const w = isRecord(raw.wallet) ? raw.wallet : {};
  let inventory: InventoryItem[] = fb.inventory.map((i) => ({ ...i }));
  if (Array.isArray(raw.inventory)) {
    const merged = new Map<string, number>();
    for (const item of raw.inventory) {
      if (!isRecord(item) || typeof item.itemId !== 'string' || !item.itemId.trim()) continue;
      if (DEPRECATED_GACHA_ITEMS.has(item.itemId)) continue;
      if (typeof item.quantity !== 'number' || !Number.isFinite(item.quantity)) continue;
      const qty = Math.floor(item.quantity);
      if (qty > 0) merged.set(item.itemId, (merged.get(item.itemId) ?? 0) + qty);
    }
    if (migratedFromV1) {
      if (!merged.has('talent-appraisal-stone')) merged.set('talent-appraisal-stone', 5);
      if (!merged.has('star-ascension-essence')) merged.set('star-ascension-essence', 4);
    }
    inventory = Array.from(merged.entries()).map(([itemId, quantity]) => ({ itemId, quantity }));
  }
  return {
    wallet: {
      gold: nonNegInt(w.gold, fb.wallet.gold),
      gems: nonNegInt(w.gems, fb.wallet.gems),
      materials: nonNegInt(w.materials, fb.wallet.materials),
      food: nonNegInt(w.food, fb.wallet.food),
    },
    inventory,
  };
}

function sanitizeHeroes(raw: unknown, fb: HeroesSaveSection): HeroesSaveSection {
  if (!isRecord(raw)) return fb;
  const savedById = new Map<string, Record<string, unknown>>();
  if (Array.isArray(raw.roster)) {
    for (const item of raw.roster) {
      if (isRecord(item) && typeof item.id === 'string') {
        savedById.set(item.id, item);
      }
    }
  }

  const roster: HeroPersistedEntry[] = CANON_HERO_DEFINITIONS.map((def) => {
    const saved = savedById.get(def.id);
    const cap = getMaxStarCap(def.talentRank);
    const rawStar = saved && isStar(saved.currentStar) ? saved.currentStar : def.baseStar;
    const currentStar = Math.max(def.baseStar, Math.min(cap, rawStar)) as RarityStar;
    const talentRevealed =
      def.baseStar >= 2
        ? true
        : saved && typeof saved.talentRevealed === 'boolean'
          ? saved.talentRevealed
          : false;
    const assignedIslandId =
      saved && saved.assignedIslandId === null
        ? null
        : saved && isIslandId(saved.assignedIslandId)
          ? saved.assignedIslandId
          : def.defaultAssignedIslandId;

    return {
      id: def.id,
      currentStar,
      level: Math.max(1, saved ? nonNegInt(saved.level, 1) : 1),
      exp: saved ? nonNegInt(saved.exp, 0) : 0,
      talentRevealed,
      portraitUrl: saved && typeof saved.portraitUrl === 'string' ? saved.portraitUrl.trim() : '',
      assignedIslandId,
      showOnIsland:
        saved && typeof saved.showOnIsland === 'boolean'
          ? saved.showOnIsland
          : def.defaultShowOnIsland,
    };
  });

  const selectedHeroId =
    typeof raw.selectedHeroId === 'string' && roster.some((h) => h.id === raw.selectedHeroId)
      ? raw.selectedHeroId
      : fb.selectedHeroId;

  return { roster, selectedHeroId };
}

function sanitizeAudio(raw: unknown, fb: AudioSaveSection): AudioSaveSection {
  if (!isRecord(raw)) return fb;
  const vol = raw.audioVolume;
  return {
    isMusicEnabled:
      typeof raw.isMusicEnabled === 'boolean' ? raw.isMusicEnabled : fb.isMusicEnabled,
    isAudioEnabled:
      typeof raw.isAudioEnabled === 'boolean' ? raw.isAudioEnabled : fb.isAudioEnabled,
    audioVolume:
      typeof vol === 'number' && Number.isFinite(vol)
        ? Math.max(0, Math.min(1, vol))
        : fb.audioVolume,
  };
}

/**
 * Validates unknown JSON input and safely migrates v1 (deprecated demo gacha) -> v2 (19 canon heroes).
 * Rejects malformed or corrupted files without throwing or overwriting active state.
 */
export function validateAndMigrateSave(raw: unknown): SaveValidationResult {
  if (!isRecord(raw)) {
    return { ok: false, error: 'File Save không hợp lệ: dữ liệu gốc phải là một đối tượng JSON.' };
  }

  const version = raw.saveVersion;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return {
      ok: false,
      error: 'File Save thiếu hoặc sai trường phiên bản "saveVersion" (yêu cầu số nguyên >= 1).',
    };
  }
  if (version > CURRENT_SAVE_VERSION) {
    return {
      ok: false,
      error: `File Save thuộc phiên bản mới hơn (v${version}), chưa tương thích với bản hiện tại (v${CURRENT_SAVE_VERSION}).`,
    };
  }

  const sectionKeys = ['world', 'airships', 'economy', 'heroes', 'gacha', 'audio'] as const;
  let hasSection = false;
  for (const key of sectionKeys) {
    if (raw[key] !== undefined) {
      if (!isRecord(raw[key])) {
        return { ok: false, error: `File Save bị hỏng cấu trúc tại mục "${key}".` };
      }
      hasSection = true;
    }
  }
  if (!hasSection) {
    return {
      ok: false,
      error: 'File Save không chứa dữ liệu WorldWeb hợp lệ (thiếu toàn bộ mục dữ liệu).',
    };
  }

  const defaults = createDefaultSaveData();
  const migratedFromV1 = version < CURRENT_SAVE_VERSION;
  const savedAt =
    typeof raw.savedAt === 'string' && !Number.isNaN(Date.parse(raw.savedAt))
      ? raw.savedAt
      : defaults.savedAt;

  // v1 -> v2 migration drops deprecated demo `gacha` data and initializes all 19 canon heroes cleanly
  const migrated: WorldWebSaveData = {
    saveVersion: CURRENT_SAVE_VERSION,
    savedAt,
    world: sanitizeWorld(raw.world, defaults.world),
    airships: sanitizeAirships(raw.airships, defaults.airships),
    economy: sanitizeEconomy(raw.economy, defaults.economy, migratedFromV1),
    heroes: migratedFromV1 ? defaults.heroes : sanitizeHeroes(raw.heroes, defaults.heroes),
    audio: sanitizeAudio(raw.audio, defaults.audio),
  };
  return { ok: true, data: migrated };
}
