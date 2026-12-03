import { create } from 'zustand';
import { useEconomyStore } from '@/features/shop/useEconomyStore';
import { CANON_HERO_DEFINITIONS } from '../registry';
import {
  APPRAISAL_GOLD_COST,
  TALENT_RANK_META,
  computeHeroStats,
  getMaxStarCap,
  getPromotionCost,
} from '../talentSystem';
import type {
  HeroActionResult,
  HeroDefinition,
  HeroInstance,
  HeroPersistedEntry,
  PlayerIslandId,
  RarityStar,
} from '../types';

function buildHeroInstance(def: HeroDefinition, override?: Partial<HeroPersistedEntry>): HeroInstance {
  const maxStarCap = getMaxStarCap(def.talentRank);
  const rawStar = override?.currentStar ?? def.baseStar;
  const clampedStar = Math.max(def.baseStar, Math.min(maxStarCap, rawStar)) as RarityStar;
  const level = Math.max(1, override?.level ?? 1);
  const exp = Math.max(0, override?.exp ?? 0);
  // 1★ heroes default to unrevealed talent (?); 2★+ are always revealed
  const talentRevealed =
    def.baseStar >= 2 ? true : (override?.talentRevealed ?? false);
  const assignedIslandId =
    override && override.assignedIslandId !== undefined
      ? override.assignedIslandId
      : def.defaultAssignedIslandId;
  const showOnIsland = override?.showOnIsland ?? def.defaultShowOnIsland;
  const portraitUrl = override?.portraitUrl ?? '';

  return {
    ...def,
    currentStar: clampedStar,
    maxStarCap,
    talentRevealed,
    level,
    exp,
    portraitUrl,
    assignedIslandId,
    showOnIsland,
    stats: computeHeroStats(def.baseStats, def.baseStar, clampedStar, level, def.talentRank),
  };
}

export function createDefaultHeroRoster(): HeroInstance[] {
  return CANON_HERO_DEFINITIONS.map((def) => buildHeroInstance(def));
}

export function toPersistedHeroEntries(heroes: HeroInstance[]): HeroPersistedEntry[] {
  return heroes.map((h) => ({
    id: h.id,
    currentStar: h.currentStar,
    level: h.level,
    exp: h.exp,
    talentRevealed: h.talentRevealed,
    portraitUrl: h.portraitUrl,
    assignedIslandId: h.assignedIslandId,
    showOnIsland: h.showOnIsland,
  }));
}

interface HeroStoreState {
  heroes: HeroInstance[];
  selectedHeroId: string;
  isAdminFreeMode: boolean;

  selectHero: (heroId: string) => void;
  setAdminFreeMode: (enabled: boolean) => void;
  revealTalent: (heroId: string) => HeroActionResult;
  promoteHero: (heroId: string) => HeroActionResult;
  setHeroPortraitUrl: (heroId: string, url: string) => void;
  clearHeroPortraitUrl: (heroId: string) => void;
  setHeroIslandAssignment: (
    heroId: string,
    islandId: PlayerIslandId | null,
    showOnIsland?: boolean,
  ) => void;
  toggleHeroShowOnIsland: (heroId: string) => void;
  hydrateHeroes: (entries: HeroPersistedEntry[], selectedHeroId?: string) => void;
}

export const useHeroStore = create<HeroStoreState>((set, get) => ({
  heroes: createDefaultHeroRoster(),
  selectedHeroId: 'eolka',
  isAdminFreeMode: false,

  selectHero: (heroId) => {
    const exists = get().heroes.some((h) => h.id === heroId);
    if (exists) set({ selectedHeroId: heroId });
  },

  setAdminFreeMode: (enabled) => set({ isAdminFreeMode: enabled }),

  revealTalent: (heroId) => {
    const { heroes, isAdminFreeMode } = get();
    const target = heroes.find((h) => h.id === heroId);
    if (!target) return { ok: false, message: 'Không tìm thấy anh hùng.' };
    if (target.talentRevealed) {
      return { ok: false, message: `${target.name} đã được giám định thiên phú.` };
    }

    if (!isAdminFreeMode) {
      const eco = useEconomyStore.getState();
      const usedStone = eco.consumeItem('talent-appraisal-stone', 1);
      if (!usedStone) {
        const spent = eco.spendCurrency(APPRAISAL_GOLD_COST, 0);
        if (!spent.ok) return spent;
      }
    }

    set({
      heroes: heroes.map((h) => (h.id === heroId ? { ...h, talentRevealed: true } : h)),
    });
    const meta = TALENT_RANK_META[target.talentRank];
    return {
      ok: true,
      message: `Đã khai mở Thiên phú ${target.name}: Bậc ${meta.rank} (${meta.label}) — Tối đa ${meta.maxStarCap}★!`,
    };
  },

  promoteHero: (heroId) => {
    const { heroes, isAdminFreeMode } = get();
    const target = heroes.find((h) => h.id === heroId);
    if (!target) return { ok: false, message: 'Không tìm thấy anh hùng.' };
    if (!target.talentRevealed) {
      return { ok: false, message: 'Cần Giám định Thiên phú trước khi Thăng Sao!' };
    }
    if (target.currentStar >= target.maxStarCap) {
      return {
        ok: false,
        message: `${target.name} đã đạt giới hạn Thiên phú (Max ${target.maxStarCap}★).`,
      };
    }

    if (!isAdminFreeMode) {
      const cost = getPromotionCost(target.currentStar);
      const eco = useEconomyStore.getState();
      const spent = eco.spendCurrency(cost.gold, cost.gems);
      if (!spent.ok) return spent;
    }

    const nextStar = (target.currentStar + 1) as RarityStar;
    set({
      heroes: heroes.map((h) =>
        h.id === heroId
          ? {
              ...h,
              currentStar: nextStar,
              stats: computeHeroStats(h.baseStats, h.baseStar, nextStar, h.level, h.talentRank),
            }
          : h,
      ),
    });
    return {
      ok: true,
      message: `${target.name} đã Thăng Sao thành công lên ${nextStar}★!`,
    };
  },

  setHeroPortraitUrl: (heroId, url) => {
    const cleaned = url.trim();
    set((state) => ({
      heroes: state.heroes.map((h) => (h.id === heroId ? { ...h, portraitUrl: cleaned } : h)),
    }));
  },

  clearHeroPortraitUrl: (heroId) =>
    set((state) => ({
      heroes: state.heroes.map((h) => (h.id === heroId ? { ...h, portraitUrl: '' } : h)),
    })),

  setHeroIslandAssignment: (heroId, islandId, showOnIsland) =>
    set((state) => ({
      heroes: state.heroes.map((h) =>
        h.id === heroId
          ? {
              ...h,
              assignedIslandId: islandId,
              showOnIsland: showOnIsland ?? (islandId !== null ? h.showOnIsland : false),
            }
          : h,
      ),
    })),

  toggleHeroShowOnIsland: (heroId) =>
    set((state) => ({
      heroes: state.heroes.map((h) => {
        if (h.id !== heroId) return h;
        const nextShow = !h.showOnIsland;
        return {
          ...h,
          showOnIsland: nextShow,
          assignedIslandId: nextShow && !h.assignedIslandId ? h.defaultAssignedIslandId : h.assignedIslandId,
        };
      }),
    })),

  hydrateHeroes: (entries, selectedHeroId) => {
    const byId = new Map(entries.map((entry) => [entry.id, entry]));
    const hydrated = CANON_HERO_DEFINITIONS.map((def) => buildHeroInstance(def, byId.get(def.id)));
    const validSelected =
      selectedHeroId && hydrated.some((h) => h.id === selectedHeroId) ? selectedHeroId : 'eolka';
    set({ heroes: hydrated, selectedHeroId: validSelected });
  },
}));
