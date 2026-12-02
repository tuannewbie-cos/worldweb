import type { HeroEntity, HeroRole, HeroStats, RarityStar } from '@/types/game';

export type { HeroEntity, HeroRole, HeroStats, RarityStar };

export type AdminRatePresetId = 'hardcore' | 'balanced' | 'test6';

export type RarityWeights = Record<RarityStar, number>;

export interface GachaHero {
  id: string;
  name: string;
  title: string;
  stars: RarityStar;
  role: HeroRole;
  stats: HeroStats;
  description: string;
  primaryColor: string;
  secondaryColor: string;
}

export interface RarityStyleMeta {
  stars: RarityStar;
  label: string;
  tierTag: string;
  color: string;
  bgTint: string;
  borderColor: string;
  glowShadow: string;
}
