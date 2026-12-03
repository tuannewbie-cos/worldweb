import type { HeroElement, HeroRole, HeroStats, RarityStar, TalentRank } from './types';

export interface TalentRankMeta {
  rank: TalentRank;
  label: string;
  tierLabel: string;
  maxStarCap: RarityStar;
  growthMultiplier: number;
  badgeColor: string;
  badgeBg: string;
}

export const TALENT_RANK_META: Record<TalentRank, TalentRankMeta> = {
  D: {
    rank: 'D',
    label: 'Phàm nhân',
    tierLabel: 'D · Phàm nhân',
    maxStarCap: 2,
    growthMultiplier: 1.0,
    badgeColor: '#CBD5E1',
    badgeBg: '#334155',
  },
  C: {
    rank: 'C',
    label: 'Khá',
    tierLabel: 'C · Khá',
    maxStarCap: 3,
    growthMultiplier: 1.15,
    badgeColor: '#A7F3D0',
    badgeBg: '#1E4D3B',
  },
  B: {
    rank: 'B',
    label: 'Tinh anh',
    tierLabel: 'B · Tinh anh',
    maxStarCap: 4,
    growthMultiplier: 1.3,
    badgeColor: '#BFDBFE',
    badgeBg: '#1E3A6E',
  },
  A: {
    rank: 'A',
    label: 'Thiên tài',
    tierLabel: 'A · Thiên tài',
    maxStarCap: 5,
    growthMultiplier: 1.5,
    badgeColor: '#E9D5FF',
    badgeBg: '#5B21B6',
  },
  S: {
    rank: 'S',
    label: 'Dị biệt',
    tierLabel: 'S · Dị biệt',
    maxStarCap: 6,
    growthMultiplier: 1.8,
    badgeColor: '#FDE68A',
    badgeBg: '#92400E',
  },
  EX: {
    rank: 'EX',
    label: 'Siêu Việt / Dị biệt',
    tierLabel: 'EX · Dị biệt Tối thượng',
    maxStarCap: 6,
    growthMultiplier: 1.8,
    badgeColor: '#FFF1F2',
    badgeBg: '#BE123C',
  },
};

export const ROLE_META: Record<HeroRole, { label: string; shortLabel: string }> = {
  mage: { label: 'Pháp sư', shortLabel: 'Pháp sư' },
  swordsman: { label: 'Kiếm sĩ', shortLabel: 'Kiếm sĩ' },
  lancer: { label: 'Thương thủ', shortLabel: 'Thương thủ' },
  archer: { label: 'Cung thủ', shortLabel: 'Cung thủ' },
  assassin: { label: 'Sát thủ', shortLabel: 'Sát thủ' },
  tank: { label: 'Đỡ đòn', shortLabel: 'Đỡ đòn' },
  blacksmith: { label: 'Thợ rèn', shortLabel: 'Thợ rèn' },
  support: { label: 'Hỗ trợ', shortLabel: 'Hỗ trợ' },
  anomaly: { label: 'Dị biệt Hệ thống', shortLabel: 'Dị biệt' },
};

export const ELEMENT_META: Record<
  HeroElement,
  { label: string; color: string; bgTint: string; borderColor: string }
> = {
  fire: {
    label: 'Lửa',
    color: '#F97316',
    bgTint: 'rgba(249, 115, 22, 0.16)',
    borderColor: '#EA580C',
  },
  lightning: {
    label: 'Lôi',
    color: '#38BDF8',
    bgTint: 'rgba(56, 189, 248, 0.16)',
    borderColor: '#7C3AED',
  },
  physical: {
    label: 'Vật lý',
    color: '#CBD5E1',
    bgTint: 'rgba(148, 163, 184, 0.16)',
    borderColor: '#64748B',
  },
  support: {
    label: 'Hỗ trợ',
    color: '#34D399',
    bgTint: 'rgba(52, 211, 153, 0.16)',
    borderColor: '#10B981',
  },
};

export function getMaxStarCap(rank: TalentRank): RarityStar {
  return TALENT_RANK_META[rank].maxStarCap;
}

export function getTalentGrowthMultiplier(rank: TalentRank): number {
  return TALENT_RANK_META[rank].growthMultiplier;
}

/**
 * Dynamically calculates Hero stats from baseStats, star promotions, level, and Talent Rank.
 */
export function computeHeroStats(
  baseStats: HeroStats,
  baseStar: RarityStar,
  currentStar: RarityStar,
  level: number,
  talentRank: TalentRank,
): HeroStats {
  const mult = getTalentGrowthMultiplier(talentRank);
  const starDelta = Math.max(0, currentStar - baseStar);
  const starFactor = 1 + starDelta * 0.34 * mult;
  const levelFactor = 1 + Math.max(0, level - 1) * 0.05 * mult;
  const totalFactor = starFactor * levelFactor;

  return {
    hp: Math.round(baseStats.hp * totalFactor),
    atk: Math.round(baseStats.atk * totalFactor),
    def: Math.round(baseStats.def * totalFactor),
    spd: Math.round(baseStats.spd * (1 + starDelta * 0.08 * mult + Math.max(0, level - 1) * 0.01)),
  };
}

export interface PromotionCost {
  gold: number;
  gems: number;
  essenceQty: number;
}

export function getPromotionCost(currentStar: RarityStar): PromotionCost {
  const table: Record<RarityStar, PromotionCost> = {
    1: { gold: 800, gems: 150, essenceQty: 1 },
    2: { gold: 1500, gems: 300, essenceQty: 1 },
    3: { gold: 3000, gems: 600, essenceQty: 2 },
    4: { gold: 5500, gems: 1200, essenceQty: 2 },
    5: { gold: 9000, gems: 2200, essenceQty: 3 },
    6: { gold: 0, gems: 0, essenceQty: 0 },
  };
  return table[currentStar];
}

export const APPRAISAL_GOLD_COST = 500;
