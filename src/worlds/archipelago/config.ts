import type { IslandSlotId, SmallIslandThemeId } from '@/types/world';

export interface IslandSlotConfig {
  id: IslandSlotId;
  index: 1 | 2 | 3 | 4;
  label: string;
  ownerLabel: string;
  compassLabel: string;
  shortCompass: string;
  gateColor: string;
  gateColorName: string;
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

/** 2x expanded Pick Me Up Lobby + widely separated 4-island ocean-of-clouds scale */
export const LOBBY_OUTER_RADIUS = 54.0;
export const LOBBY_WATER_RADIUS = 47.2;
export const LOBBY_PLAZA_RADIUS = 28.5;
export const SMALL_ISLAND_RADIUS = 15.4;
export const SMALL_ISLAND_WALL_RADIUS = 14.3;

function makeSlot(
  id: IslandSlotId,
  index: 1 | 2 | 3 | 4,
  compassLabel: string,
  shortCompass: string,
  gateColor: string,
  gateColorName: string,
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
    ownerLabel: `Đảo Người Chơi ${index}`,
    compassLabel,
    shortCompass,
    gateColor,
    gateColorName,
    position: [x, y, z],
    rotationY: Math.atan2(-x, -z),
    bobPhase,
    bobSpeed,
    bobAmplitude: 0.38,
  };
}

/**
 * 4 Player Islands pushed ~2.2x farther from the 2x Central Lobby (radius ~150)
 * creating a sweeping ocean-of-clouds corridor between docks.
 */
export const ISLAND_SLOTS: IslandSlotConfig[] = [
  makeSlot('island-1', 1, 'Đông-Bắc', 'ĐB', '#E54D5E', 'Đỏ Ruby', 106, 2.5, -106, 0.2, 0.44),
  makeSlot('island-2', 2, 'Tây-Bắc', 'TB', '#32C8DC', 'Xanh Ngọc', -106, 4.0, -106, 1.85, 0.41),
  makeSlot('island-3', 3, 'Tây-Nam', 'TN', '#9B6BFF', 'Tím Thạch Anh', -106, 1.6, 106, 3.4, 0.46),
  makeSlot('island-4', 4, 'Đông-Nam', 'ĐN', '#F2B83B', 'Vàng Kim', 106, 3.2, 106, 4.95, 0.43),
];

export const SMALL_ISLAND_THEMES: SmallIslandThemeMeta[] = [
  {
    id: 'japanese',
    name: 'Nhật Bản',
    shortName: 'Nhật Bản',
    subtitle: 'Chùa mái cong, hồ cá Koi, trà thất, vườn thiền & tường thành Nhật',
    accentColor: '#C95A49',
    swatchGradient: 'linear-gradient(135deg, #F3B8C8 0%, #6D9354 55%, #D97A42 100%)',
    grassColor: '#86B067',
    soilColor: '#9E7D5E',
    rockColor: '#787C84',
  },
  {
    id: 'roman',
    name: 'La Mã',
    shortName: 'La Mã',
    subtitle: 'Đền cổ điển, hồ phản chiếu, cầu dẫn nước & tường thành cẩm thạch',
    accentColor: '#B85443',
    swatchGradient: 'linear-gradient(135deg, #EAE5DC 0%, #C65A47 55%, #759C68 100%)',
    grassColor: '#90B672',
    soilColor: '#B9A68B',
    rockColor: '#9A968E',
  },
  {
    id: 'hobbit',
    name: 'Nhà Hobbit',
    shortName: 'Nhà Hobbit',
    subtitle: 'Làng 3 nhà đồi cỏ, cối xay nước, vườn bí ngô & tường đá cuội dây leo',
    accentColor: '#7B9B54',
    swatchGradient: 'linear-gradient(135deg, #74A356 0%, #C79258 55%, #E7CA78 100%)',
    grassColor: '#75A453',
    soilColor: '#8D6748',
    rockColor: '#735F4E',
  },
  {
    id: 'meadow',
    name: 'Đảo Bình Yên',
    shortName: 'Bình Yên',
    subtitle: 'Quán trà, chòi gỗ, hồ thác 2 tầng, 5 ô đất Pet & lan can đá sáng',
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

export function getIslandSlot(slotId: IslandSlotId): IslandSlotConfig {
  return ISLAND_SLOTS.find((s) => s.id === slotId) ?? ISLAND_SLOTS[0];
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
