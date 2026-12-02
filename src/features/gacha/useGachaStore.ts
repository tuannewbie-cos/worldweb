import { create } from 'zustand';
import { RARITY_ORDER, getHeroesByStar } from './heroPool';
import type {
  AdminRatePresetId,
  GachaHero,
  RarityStar,
  RarityWeights,
  RosterEntry,
} from './types';

const GACHA_STORAGE_KEY = 'worldweb:gacha-roster:v1';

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

interface PersistedGacha {
  roster: Record<string, RosterEntry>;
  totalPulls: number;
}

function loadGachaData(): PersistedGacha {
  if (typeof window === 'undefined') return { roster: {}, totalPulls: 0 };
  try {
    const raw = window.localStorage.getItem(GACHA_STORAGE_KEY);
    if (!raw) return { roster: {}, totalPulls: 0 };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { roster: {}, totalPulls: 0 };
    const rec = parsed as Record<string, unknown>;
    const roster: Record<string, RosterEntry> = {};
    if (rec.roster && typeof rec.roster === 'object') {
      Object.entries(rec.roster as Record<string, unknown>).forEach(([k, v]) => {
        if (v && typeof v === 'object') {
          const entry = v as Partial<RosterEntry>;
          if (typeof entry.heroId === 'string' && typeof entry.count === 'number' && entry.count > 0) {
            roster[k] = {
              heroId: entry.heroId,
              count: Math.floor(entry.count),
              firstPulledAt: typeof entry.firstPulledAt === 'number' ? entry.firstPulledAt : Date.now(),
            };
          }
        }
      });
    }
    const totalPulls =
      typeof rec.totalPulls === 'number' && Number.isFinite(rec.totalPulls)
        ? Math.max(0, Math.floor(rec.totalPulls))
        : 0;
    return { roster, totalPulls };
  } catch {
    return { roster: {}, totalPulls: 0 };
  }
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
  // Fallback to highest non-zero rarity if floating point rounding overshoots slightly
  for (let i = RARITY_ORDER.length - 1; i >= 0; i -= 1) {
    const star = RARITY_ORDER[i];
    if (rates[star] > 0) return star;
  }
  return 1;
}

export interface GachaRollOutcome {
  heroes: GachaHero[];
  highestStar: RarityStar;
  newHeroIds: string[];
}

interface GachaStoreState {
  weights: RarityWeights;
  activePreset: AdminRatePresetId | 'custom';
  roster: Record<string, RosterEntry>;
  totalPulls: number;

  setWeight: (star: RarityStar, value: number) => void;
  applyPreset: (presetId: AdminRatePresetId) => void;
  rollHeroes: (count: 1 | 10) => GachaRollOutcome;
}

const initialData = loadGachaData();

export const useGachaStore = create<GachaStoreState>((set, get) => ({
  weights: { ...ADMIN_RATE_PRESETS.hardcore.weights },
  activePreset: 'hardcore',
  roster: initialData.roster,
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

  rollHeroes: (count) => {
    const { weights, roster, totalPulls } = get();
    const rates = normalizeRarityRates(weights);
    const heroes: GachaHero[] = [];
    let highestStar: RarityStar = 1;
    const nextRoster: Record<string, RosterEntry> = { ...roster };
    const newHeroIds: string[] = [];
    const now = Date.now();

    for (let i = 0; i < count; i += 1) {
      const star = pickStarFromRates(rates);
      if (star > highestStar) highestStar = star;
      const pool = getHeroesByStar(star);
      const picked = pool[Math.floor(Math.random() * pool.length)];
      heroes.push(picked);

      const existing = nextRoster[picked.id];
      if (!existing) {
        newHeroIds.push(picked.id);
        nextRoster[picked.id] = { heroId: picked.id, count: 1, firstPulledAt: now };
      } else {
        nextRoster[picked.id] = { ...existing, count: existing.count + 1 };
      }
    }

    const nextTotal = totalPulls + count;
    saveGachaData({ roster: nextRoster, totalPulls: nextTotal });
    set({ roster: nextRoster, totalPulls: nextTotal });

    return { heroes, highestStar, newHeroIds };
  },
}));
