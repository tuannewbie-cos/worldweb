import { create } from 'zustand';
import type { GachaPullHistoryEntry, HeroEntity, PlayerIslandId } from '@/types/game';
import { RARITY_ORDER, getHeroesByStar } from './heroPool';
import type { AdminRatePresetId, GachaHero, RarityStar, RarityWeights } from './types';

const MAX_PULL_HISTORY = 50;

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

export interface HydrateGachaPayload {
  heroes: HeroEntity[];
  totalPulls: number;
  pullHistory: GachaPullHistoryEntry[];
  weights: RarityWeights;
  activePreset: AdminRatePresetId | 'custom';
}

interface GachaStoreState {
  weights: RarityWeights;
  activePreset: AdminRatePresetId | 'custom';
  heroes: HeroEntity[];
  totalPulls: number;
  pullHistory: GachaPullHistoryEntry[];

  setWeight: (star: RarityStar, value: number) => void;
  applyPreset: (presetId: AdminRatePresetId) => void;
  rollHeroes: (count: 1 | 10, assignedIslandId?: PlayerIslandId) => GachaRollOutcome;
  assignHeroToIsland: (instanceId: string, islandId: PlayerIslandId) => void;
  hydrateGacha: (payload: HydrateGachaPayload) => void;
}

export const useGachaStore = create<GachaStoreState>((set, get) => ({
  weights: { ...ADMIN_RATE_PRESETS.hardcore.weights },
  activePreset: 'hardcore',
  heroes: [],
  totalPulls: 0,
  pullHistory: [],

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
    const { weights, heroes: existingHeroes, totalPulls, pullHistory } = get();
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

    const historyEntry: GachaPullHistoryEntry = {
      pulledAt: now,
      count,
      highestStar,
      heroIds: pulledTemplates.map((h) => h.id),
    };

    const nextHeroes = [...existingHeroes, ...createdEntities];
    const nextTotal = totalPulls + count;
    const nextHistory = [historyEntry, ...pullHistory].slice(0, MAX_PULL_HISTORY);

    set({ heroes: nextHeroes, totalPulls: nextTotal, pullHistory: nextHistory });

    return {
      heroes: pulledTemplates,
      entities: createdEntities,
      highestStar,
      newHeroIds,
    };
  },

  assignHeroToIsland: (instanceId, islandId) =>
    set((state) => ({
      heroes: state.heroes.map((h) =>
        h.instanceId === instanceId ? { ...h, assignedIslandId: islandId } : h,
      ),
    })),

  hydrateGacha: (payload) =>
    set({
      heroes: payload.heroes.map((h) => ({ ...h, stats: { ...h.stats } })),
      totalPulls: payload.totalPulls,
      pullHistory: payload.pullHistory.map((entry) => ({
        ...entry,
        heroIds: [...entry.heroIds],
      })),
      weights: { ...payload.weights },
      activePreset: payload.activePreset,
    }),
}));
