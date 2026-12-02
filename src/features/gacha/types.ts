export type RarityStar = 1 | 2 | 3 | 4 | 5 | 6;

export type HeroRole = 'Chiến binh' | 'Pháp sư' | 'Cung thủ' | 'Hỗ trợ' | 'Đỡ đòn';

export type AdminRatePresetId = 'hardcore' | 'balanced' | 'test6';

export type RarityWeights = Record<RarityStar, number>;

export interface HeroStats {
  atk: number;
  hp: number;
  def: number;
}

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

export interface RosterEntry {
  heroId: string;
  count: number;
  firstPulledAt: number;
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
