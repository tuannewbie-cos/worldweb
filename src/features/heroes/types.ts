import type {
  HeroElement,
  HeroPersistedEntry,
  HeroRole,
  HeroStats,
  PlayerIslandId,
  RarityStar,
  TalentRank,
} from '@/types/game';

export type {
  HeroElement,
  HeroPersistedEntry,
  HeroRole,
  HeroStats,
  PlayerIslandId,
  RarityStar,
  TalentRank,
};

export interface HeroSkill {
  name: string;
  description: string;
  effectTag: string;
}

export interface HeroVisualPalette {
  primary: string;
  secondary: string;
  accent: string;
  hair: string;
  skin: string;
}

export interface HeroDefinition {
  id: string;
  name: string;
  title: string;
  lore: string;
  role: HeroRole;
  element: HeroElement;
  baseStar: RarityStar;
  talentRank: TalentRank;
  wikiUrl: string;
  defaultShowOnIsland: boolean;
  defaultAssignedIslandId: PlayerIslandId;
  baseStats: HeroStats;
  skills: HeroSkill[];
  palette: HeroVisualPalette;
}

export interface HeroInstance extends HeroDefinition {
  currentStar: RarityStar;
  maxStarCap: RarityStar;
  talentRevealed: boolean;
  level: number;
  exp: number;
  portraitUrl: string;
  stats: HeroStats;
  assignedIslandId: PlayerIslandId | null;
  showOnIsland: boolean;
}

export interface HeroActionResult {
  ok: boolean;
  message: string;
}
