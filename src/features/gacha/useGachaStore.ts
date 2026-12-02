import { create } from 'zustand';
import type { HeroEntity, PlayerIslandId } from '@/types/game';
import { RARITY_ORDER, getHeroById, getHeroesByStar } from './heroPool';
import type { AdminRatePresetId, GachaHero, RarityStar, RarityWeights } from './types';

const GACHA_STORAGE_KEY = 'worldweb:gacha-heroes:v2';
const LEGACY_GACHA_STORAGE_KEY = 'worldweb:gacha-roster:v1';

export const ADMIN_RATE_PRESETS: Record<
  AdminRatePresetId,
  { label: string; subtitle: string; weights: RarityWeights }
> = {
  hardcore: {
    label: 'Chuẩn Khắc Nghiệt (Pick Me Up)',
    subtitle: '1★ 45% · 2★ 30% · 3★ 15% · 4★ 7% · 5★ 2.5% · 6★ 0.5%',
    weights: { 1: 45, 2: 30, 3: 15, 4: 7, 5: 2.5, 6: 0.5 },
  },
  balanced: {
    label: 'Cân bằng',
    subtitle: 'Phân bổ đều các bậc để dễ thử trải nghiệm nhiều cấp sao',
    weights: { 1: 15, 2: 20, 3: 25, 4: 20, 5: 13, 6: 7 },
  },
  test6: {
    label: 'Test 6★ (100% 6★)',
    subtitle: 'Đẩy tỉ lệ 6★ lên tuyệt đối để test ngay hiệu ứng Thần Thoại SSR+',
    weights: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 100 },
  },
};

const VALID_ISLANDS: readonly PlayerIslandId[] = ['island-1', 'island-2', 'island-3', 'island-4'];

function isValidIslandId(value: unknown): value is PlayerIslandId {
  return typeof value === 'string' && VALID_ISLANDS.includes(value as PlayerIslandId);
}

/**
 * Safely normalizes any non-negative weights into percentages summing strictly to 100%.
 * Guarantees zero NaN or division-by-zero even if the user drags all sliders to 0.
 */
export function normalizeRarityRates(weights: RarityWeights): Record<RarityStar, number> {
  const total = RARITY_ORDER.reduce((sum, s) => sum + Math.max(0, weights[s]), 0);
  if (total <= 0.0001) {
    return { 1: 100, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  }
  return {
    1: (Math.max(0, weights[1]) / total) * 100,
    2: (Math.max(0, weights[2]) / total) * 100,
    3: (Math.max(0, weights[3]) / total) * 100,
    4: (Math.max(0, weights[4]) / total) * 100,
    5: (Math.max(0, weights[5]) / total) * 100,
    6: (Math.max(0, weights[6]) / total) * 100,
  };
}

let heroInstanceSeq = 0;

function createHeroEntity(
  template: GachaHero,
  assignedIslandId: PlayerIslandId,
  obtainedAt: number,
): HeroEntity {
  heroInstanceSeq += 1;
  return {
    instanceId: `hero-${obtainedAt}-${heroInstanceSeq}`,
    templateId: template.id,
    name: template.name,
    title: template.title,
    stars: template.stars,
    role: template.role,
    stats: { ...template.stats },
    level: 1,
    exp: 0,
    assignedIslandId,
    obtainedAt,
  };
}

interface PersistedGacha {
  heroes: HeroEntity[];
  totalPulls: number;
}

function loadGachaData(): PersistedGacha {
  if (typeof window === 'undefined') return { heroes: [], totalPulls: 0 };
  try {
    const rawV2 = window.localStorage.getItem(GACHA_STORAGE_KEY);
    if (rawV2) {
      const parsed: unknown = JSON.parse(rawV2);
      if (parsed && typeof parsed === 'object') {
        const rec = parsed as Record<string, unknown>;
        const heroes: HeroEntity[] = [];
        if (Array.isArray(rec.heroes)) {
          rec.heroes.forEach((item) => {
            if (!item || typeof item !== 'object') return;
            const e = item as Partial<HeroEntity>;
            if (typeof e.instanceId !== 'string' || typeof e.templateId !== 'string') return;
            const tpl = getHeroById(e.templateId);
            if (!tpl) return;
            heroes.push({
              instanceId: e.instanceId,
              templateId: tpl.id,
              name: tpl.name,
              title: tpl.title,
              stars: tpl.stars,
              role: tpl.role,
              stats: e.stats
                ? { atk: e.stats.atk, hp: e.stats.hp, def: e.stats.def }
                : { ...tpl.stats },
              level: typeof e.level === 'number' && e.level >= 1 ? Math.floor(e.level) : 1,
              exp: typeof e.exp === 'number' && e.exp >= 0 ? Math.floor(e.exp) : 0,
              assignedIslandId: isValidIslandId(e.assignedIslandId)
                ? e.assignedIslandId
                : 'island-1',
              obtainedAt: typeof e.obtainedAt === 'number' ? e.obtainedAt : Date.now(),
            });
          });
        }
        const totalPulls =
          typeof rec.totalPulls === 'number' && Number.isFinite(rec.totalPulls)
            ? Math.max(heroes.length, Math.floor(rec.totalPulls))
            : heroes.length;
        return { heroes, totalPulls };
      }
    }

    // Graceful migration from Day 0 v1 roster record -> HeroEntity[]
    const rawV1 = window.localStorage.getItem(LEGACY_GACHA_STORAGE_KEY);
    if (rawV1) {
      const parsed: unknown = JSON.parse(rawV1);
      if (parsed && typeof parsed === 'object') {
        const rec = parsed as Record<string, unknown>;
        const heroes: HeroEntity[] = [];
        if (rec.roster && typeof rec.roster === 'object') {
          Object.values(rec.roster as Record<string, unknown>).forEach((entry) => {
            if (!entry || typeof entry !== 'object') return;
            const r = entry as { heroId?: string; count?: number; firstPulledAt?: number };
            if (typeof r.heroId !== 'string' || typeof r.count !== 'number') return;
            const tpl = getHeroById(r.heroId);
            if (!tpl) return;
            const count = Math.min(50, Math.max(0, Math.floor(r.count)));
            const ts = typeof r.firstPulledAt === 'number' ? r.firstPulledAt : Date.now();
            for (let i = 0; i < count; i += 1) {
              heroes.push(createHeroEntity(tpl, 'island-1', ts + i));
            }
          });
        }
        const totalPulls =
          typeof rec.totalPulls === 'number' && Number.isFinite(rec.totalPulls)
            ? Math.max(heroes.length, Math.floor(rec.totalPulls))
            : heroes.length;
        const migrated: PersistedGacha = { heroes, totalPulls };
        saveGachaData(migrated);
        return migrated;
      }
    }
  } catch {
    // Fall back to empty collection gracefully
  }
  return { heroes: [], totalPulls: 0 };
}

function saveGachaData(data: PersistedGacha): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GACHA_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors gracefully
  }
}

function pickStarFromRates(rates: Record<RarityStar, number>): RarityStar {
  const roll = Math.random() * 100;
  let accum = 0;
  for (const star of RARITY_ORDER) {
    accum += rates[star];
    if (roll <= accum) return star;
  }
  for (let i = RARITY_ORDER.length - 1; i >= 0; i -= 1) {
    const star = RARITY_ORDER[i];
    if (rates[star] > 0) return star;
  }
  return 1;
}

export interface GachaRollOutcome {
  heroes: GachaHero[];
  entities: HeroEntity[];
  highestStar: RarityStar;
  newHeroIds: string[];
}

interface GachaStoreState {
  weights: RarityWeights;
  activePreset: AdminRatePresetId | 'custom';
  heroes: HeroEntity[];
  totalPulls: number;

  setWeight: (star: RarityStar, value: number) => void;
  applyPreset: (presetId: AdminRatePresetId) => void;
  rollHeroes: (count: 1 | 10, assignedIslandId?: PlayerIslandId) => GachaRollOutcome;
  assignHeroToIsland: (instanceId: string, islandId: PlayerIslandId) => void;
}

const initialData = loadGachaData();

export const useGachaStore = create<GachaStoreState>((set, get) => ({
  weights: { ...ADMIN_RATE_PRESETS.hardcore.weights },
  activePreset: 'hardcore',
  heroes: initialData.heroes,
  totalPulls: initialData.totalPulls,

  setWeight: (star, value) =>
    set((state) => ({
      weights: {
        ...state.weights,
        [star]: Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0)),
      },
      activePreset: 'custom',
    })),

  applyPreset: (presetId) =>
    set({
      weights: { ...ADMIN_RATE_PRESETS[presetId].weights },
      activePreset: presetId,
    }),

  rollHeroes: (count, assignedIslandId = 'island-1') => {
    const { weights, heroes: existingHeroes, totalPulls } = get();
    const rates = normalizeRarityRates(weights);
    const ownedTemplateSet = new Set(existingHeroes.map((h) => h.templateId));

    const pulledTemplates: GachaHero[] = [];
    const createdEntities: HeroEntity[] = [];
    let highestStar: RarityStar = 1;
    const newHeroIds: string[] = [];
    const now = Date.now();

    for (let i = 0; i < count; i += 1) {
      const star = pickStarFromRates(rates);
      if (star > highestStar) highestStar = star;
      const pool = getHeroesByStar(star);
      const picked = pool[Math.floor(Math.random() * pool.length)];
      pulledTemplates.push(picked);

      if (!ownedTemplateSet.has(picked.id)) {
        ownedTemplateSet.add(picked.id);
        newHeroIds.push(picked.id);
      }

      createdEntities.push(createHeroEntity(picked, assignedIslandId, now + i));
    }

    const nextHeroes = [...existingHeroes, ...createdEntities];
    const nextTotal = totalPulls + count;
    saveGachaData({ heroes: nextHeroes, totalPulls: nextTotal });
    set({ heroes: nextHeroes, totalPulls: nextTotal });

    return {
      heroes: pulledTemplates,
      entities: createdEntities,
      highestStar,
      newHeroIds,
    };
  },

  assignHeroToIsland: (instanceId, islandId) =>
    set((state) => {
      const nextHeroes = state.heroes.map((h) =>
        h.instanceId === instanceId ? { ...h, assignedIslandId: islandId } : h,
      );
      saveGachaData({ heroes: nextHeroes, totalPulls: state.totalPulls });
      return { heroes: nextHeroes };
    }),
}));
