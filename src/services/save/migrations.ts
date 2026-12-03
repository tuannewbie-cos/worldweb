import type {
  AirshipTierId,
  GachaPullHistoryEntry,
  HeroEntity,
  InventoryItem,
  IslandThemeId,
  PlayerIslandId,
  RarityStar,
} from '@/types/game';
import type { AirshipDockId } from '@/features/airship/types';
import type { AdminRatePresetId, RarityWeights } from '@/features/gacha/types';
import { getHeroById } from '@/features/gacha/heroPool';
import { createDefaultSaveData } from './defaults';
import {
  CURRENT_SAVE_VERSION,
  PLAYER_ISLAND_IDS,
  VALID_AIRSHIP_DOCK_IDS,
  VALID_ISLAND_THEMES,
  type AirshipsSaveSection,
  type AudioSaveSection,
  type EconomySaveSection,
  type GachaSaveSection,
  type SaveValidationResult,
  type WorldSaveSection,
  type WorldWebSaveData,
} from './types';

export { createDefaultSaveData };

const VALID_WORLD_IDS = new Set(['archipelago', 'island-meadow']);
const VALID_PRESET_IDS: ReadonlyArray<AdminRatePresetId | 'custom'> = [
  'hardcore',
  'balanced',
  'test6',
  'custom',
];
const MAX_PULL_HISTORY = 50;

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

function sanitizeEconomy(raw: unknown, fb: EconomySaveSection): EconomySaveSection {
  if (!isRecord(raw)) return fb;
  const w = isRecord(raw.wallet) ? raw.wallet : {};
  let inventory: InventoryItem[] = fb.inventory.map((i) => ({ ...i }));
  if (Array.isArray(raw.inventory)) {
    const merged = new Map<string, number>();
    for (const item of raw.inventory) {
      if (!isRecord(item) || typeof item.itemId !== 'string' || !item.itemId.trim()) continue;
      if (typeof item.quantity !== 'number' || !Number.isFinite(item.quantity)) continue;
      const qty = Math.floor(item.quantity);
      if (qty > 0) merged.set(item.itemId, (merged.get(item.itemId) ?? 0) + qty);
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

function sanitizeGacha(raw: unknown, fb: GachaSaveSection): GachaSaveSection {
  if (!isRecord(raw)) return fb;
  const heroes: HeroEntity[] = [];
  const seen = new Set<string>();
  if (Array.isArray(raw.heroes)) {
    raw.heroes.forEach((item, idx) => {
      if (!isRecord(item) || typeof item.templateId !== 'string') return;
      const tpl = getHeroById(item.templateId);
      if (!tpl) return;
      const baseId =
        typeof item.instanceId === 'string' && item.instanceId.trim()
          ? item.instanceId
          : `hero-migrated-${Date.now()}-${idx}`;
      const instanceId = seen.has(baseId) ? `${baseId}-${idx}` : baseId;
      seen.add(instanceId);
      const st = isRecord(item.stats) ? item.stats : {};
      heroes.push({
        instanceId,
        templateId: tpl.id,
        name: tpl.name,
        title: tpl.title,
        stars: tpl.stars,
        role: tpl.role,
        stats: {
          atk: Math.max(1, nonNegInt(st.atk, tpl.stats.atk)),
          hp: Math.max(1, nonNegInt(st.hp, tpl.stats.hp)),
          def: nonNegInt(st.def, tpl.stats.def),
        },
        level: Math.max(1, nonNegInt(item.level, 1)),
        exp: nonNegInt(item.exp, 0),
        assignedIslandId: isIslandId(item.assignedIslandId) ? item.assignedIslandId : 'island-1',
        obtainedAt:
          typeof item.obtainedAt === 'number' && Number.isFinite(item.obtainedAt)
            ? item.obtainedAt
            : Date.now(),
      });
    });
  }

  const recentPullHistory: GachaPullHistoryEntry[] = [];
  if (Array.isArray(raw.recentPullHistory)) {
    for (const entry of raw.recentPullHistory.slice(0, MAX_PULL_HISTORY)) {
      if (!isRecord(entry)) continue;
      recentPullHistory.push({
        pulledAt:
          typeof entry.pulledAt === 'number' && Number.isFinite(entry.pulledAt)
            ? entry.pulledAt
            : Date.now(),
        count: entry.count === 10 ? 10 : 1,
        highestStar: isStar(entry.highestStar) ? entry.highestStar : 1,
        heroIds: Array.isArray(entry.heroIds)
          ? entry.heroIds.filter((id): id is string => typeof id === 'string').slice(0, 10)
          : [],
      });
    }
  }

  const rates = isRecord(raw.adminRates) ? raw.adminRates : {};
  const wRaw = isRecord(rates.weights) ? rates.weights : {};
  const clampW = (v: unknown, def: number): number =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : def;
  const weights: RarityWeights = {
    1: clampW(wRaw['1'], fb.adminRates.weights[1]),
    2: clampW(wRaw['2'], fb.adminRates.weights[2]),
    3: clampW(wRaw['3'], fb.adminRates.weights[3]),
    4: clampW(wRaw['4'], fb.adminRates.weights[4]),
    5: clampW(wRaw['5'], fb.adminRates.weights[5]),
    6: clampW(wRaw['6'], fb.adminRates.weights[6]),
  };

  return {
    heroes,
    totalPulls: Math.max(heroes.length, nonNegInt(raw.totalPulls, heroes.length)),
    recentPullHistory,
    adminRates: {
      weights,
      activePreset:
        typeof rates.activePreset === 'string' &&
        VALID_PRESET_IDS.includes(rates.activePreset as AdminRatePresetId | 'custom')
          ? (rates.activePreset as AdminRatePresetId | 'custom')
          : fb.adminRates.activePreset,
    },
  };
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
 * Validates unknown JSON input and safely migrates/merges missing fields with defaults.
 * Rejects malformed or corrupted save files without throwing or overwriting active state.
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

  const sectionKeys = ['world', 'airships', 'economy', 'gacha', 'audio'] as const;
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
  const savedAt =
    typeof raw.savedAt === 'string' && !Number.isNaN(Date.parse(raw.savedAt))
      ? raw.savedAt
      : defaults.savedAt;

  const migrated: WorldWebSaveData = {
    saveVersion: CURRENT_SAVE_VERSION,
    savedAt,
    world: sanitizeWorld(raw.world, defaults.world),
    airships: sanitizeAirships(raw.airships, defaults.airships),
    economy: sanitizeEconomy(raw.economy, defaults.economy),
    gacha: sanitizeGacha(raw.gacha, defaults.gacha),
    audio: sanitizeAudio(raw.audio, defaults.audio),
  };
  return { ok: true, data: migrated };
}
