import type { IslandSlotId, SmallIslandThemeId } from '@/types/world';

export interface IslandSlotConfig {
  id: IslandSlotId;
  index: 1 | 2 | 3 | 4;
  label: string;
  compassLabel: string;
  position: [number, number, number];
  /** Rotation around Y so local +Z points directly toward the Central Lobby [0, 0, 0]. */
  rotationY: number;
  bobPhase: number;
  bobSpeed: number;
  bobAmplitude: number;
}

export interface SmallIslandThemeMeta {
  id: SmallIslandThemeId;
  name: string;
  shortName: string;
  subtitle: string;
  accentColor: string;
  swatchGradient: string;
  grassColor: string;
  soilColor: string;
  rockColor: string;
}

export const LOBBY_OUTER_RADIUS = 10.8;
export const LOBBY_WATER_RADIUS = 9.5;
export const SMALL_ISLAND_RADIUS = 5.35;

function makeSlot(
  id: IslandSlotId,
  index: 1 | 2 | 3 | 4,
  compassLabel: string,
  x: number,
  y: number,
  z: number,
  bobPhase: number,
  bobSpeed: number,
): IslandSlotConfig {
  return {
    id,
    index,
    label: `Đảo ${index}`,
    compassLabel,
    position: [x, y, z],
    rotationY: Math.atan2(-x, -z),
    bobPhase,
    bobSpeed,
    bobAmplitude: 0.17,
  };
}

export const ISLAND_SLOTS: IslandSlotConfig[] = [
  makeSlot('island-1', 1, 'Đông-Bắc', 17.5, 0.75, -17.5, 0.2, 0.56),
  makeSlot('island-2', 2, 'Tây-Bắc', -17.5, 1.15, -17.5, 1.85, 0.52),
  makeSlot('island-3', 3, 'Tây-Nam', -17.5, 0.55, 17.5, 3.4, 0.58),
  makeSlot('island-4', 4, 'Đông-Nam', 17.5, 0.95, 17.5, 4.95, 0.54),
];

export const SMALL_ISLAND_THEMES: SmallIslandThemeMeta[] = [
  {
    id: 'japanese',
    name: 'Nhật Bản',
    shortName: 'Nhật Bản',
    subtitle: 'Đền mái xanh, cổng Torii đỏ, rừng tre & hoa anh đào',
    accentColor: '#C95A49',
    swatchGradient: 'linear-gradient(135deg, #F3B8C8 0%, #6D9354 55%, #D97A42 100%)',
    grassColor: '#88B16A',
    soilColor: '#9E7D5E',
    rockColor: '#7B7F86',
  },
  {
    id: 'roman',
    name: 'La Mã',
    shortName: 'La Mã',
    subtitle: 'Đền đá cổ điển, mái đỏ gạch, giàn vòm hoa rực rỡ',
    accentColor: '#B85443',
    swatchGradient: 'linear-gradient(135deg, #EAE5DC 0%, #C65A47 55%, #759C68 100%)',
    grassColor: '#92B875',
    soilColor: '#B9A68B',
    rockColor: '#9A968E',
  },
  {
    id: 'hobbit',
    name: 'Nhà Hobbit',
    shortName: 'Nhà Hobbit',
    subtitle: 'Nhà gỗ sườn đồi xanh, cửa tròn, ống khói & vườn lúa',
    accentColor: '#7B9B54',
    swatchGradient: 'linear-gradient(135deg, #74A356 0%, #C79258 55%, #E7CA78 100%)',
    grassColor: '#78A656',
    soilColor: '#8D6748',
    rockColor: '#735F4E',
  },
  {
    id: 'meadow',
    name: 'Đảo Bình Yên',
    shortName: 'Bình Yên',
    subtitle: 'Quán trà gỗ ấm, suối ngọc, cầu nhỏ & ô đất Pet',
    accentColor: '#6E9375',
    swatchGradient: 'linear-gradient(135deg, #98CBE2 0%, #F4C4D0 52%, #8FB87B 100%)',
    grassColor: '#93BA74',
    soilColor: '#B28A68',
    rockColor: '#856B56',
  },
];

export function getThemeMeta(themeId: SmallIslandThemeId): SmallIslandThemeMeta {
  return SMALL_ISLAND_THEMES.find((t) => t.id === themeId) ?? SMALL_ISLAND_THEMES[0];
}

/** Transforms a local point on a small island into world coordinates. */
export function localToIslandWorld(
  slot: IslandSlotConfig,
  localX: number,
  localY: number,
  localZ: number,
): [number, number, number] {
  const cos = Math.cos(slot.rotationY);
  const sin = Math.sin(slot.rotationY);
  return [
    Number((slot.position[0] + localX * cos + localZ * sin).toFixed(2)),
    Number((slot.position[1] + localY).toFixed(2)),
    Number((slot.position[2] - localX * sin + localZ * cos).toFixed(2)),
  ];
}
