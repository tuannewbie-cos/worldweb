import type { SmallIslandThemeId } from '@/types/world';

export interface IslandDockThemeStyle {
  deckColor: string;
  deckHoverColor: string;
  plankColor: string;
  stoneColor: string;
  primaryAccent: string;
  secondaryAccent: string;
  beaconColor: string;
  flagColor: string;
  label: string;
}

export const ISLAND_DOCK_STYLES: Record<SmallIslandThemeId, IslandDockThemeStyle> = {
  japanese: {
    deckColor: '#A64137',
    deckHoverColor: '#BE4E42',
    plankColor: '#7E2E26',
    stoneColor: '#7B8088',
    primaryAccent: '#C94335',
    secondaryAccent: '#3D6A6A',
    beaconColor: '#FF9F45',
    flagColor: '#E45746',
    label: 'Bến Torii Nhật Bản',
  },
  roman: {
    deckColor: '#DCD4C6',
    deckHoverColor: '#EAE2D5',
    plankColor: '#C5BBAE',
    stoneColor: '#E8E2D7',
    primaryAccent: '#EFEAE1',
    secondaryAccent: '#C55A47',
    beaconColor: '#FFB84E',
    flagColor: '#C55A47',
    label: 'Bến Khải Hoàn La Mã',
  },
  hobbit: {
    deckColor: '#9E6E44',
    deckHoverColor: '#B58154',
    plankColor: '#7B5332',
    stoneColor: '#8B7F70',
    primaryAccent: '#6C492D',
    secondaryAccent: '#5E9246',
    beaconColor: '#FFC45A',
    flagColor: '#73A14E',
    label: 'Bến Vòm Gỗ Hobbit',
  },
  meadow: {
    deckColor: '#BA8B5E',
    deckHoverColor: '#CE9E70',
    plankColor: '#9B6F46',
    stoneColor: '#C9C0B1',
    primaryAccent: '#F2E9D8',
    secondaryAccent: '#7AA382',
    beaconColor: '#86E4FF',
    flagColor: '#E99EB0',
    label: 'Bến Thảo Nguyên Bình Yên',
  },
};

export interface LobbyGateThemeStyle {
  gateIndex: 1 | 2 | 3 | 4;
  dockId: 'lobby-1' | 'lobby-2' | 'lobby-3' | 'lobby-4';
  name: string;
  shortName: string;
  crystalColor: string;
  crystalEmissive: string;
  bannerColor: string;
}

export const LOBBY_GATE_STYLES: Record<1 | 2 | 3 | 4, LobbyGateThemeStyle> = {
  1: {
    gateIndex: 1,
    dockId: 'lobby-1',
    name: 'Bến Đông-Bắc · Đỏ Ruby',
    shortName: 'Lobby ĐB',
    crystalColor: '#FFA1AC',
    crystalEmissive: '#FF3B53',
    bannerColor: '#D64252',
  },
  2: {
    gateIndex: 2,
    dockId: 'lobby-2',
    name: 'Bến Tây-Bắc · Xanh Ngọc',
    shortName: 'Lobby TB',
    crystalColor: '#A6F6FF',
    crystalEmissive: '#22D3EE',
    bannerColor: '#2EA9BE',
  },
  3: {
    gateIndex: 3,
    dockId: 'lobby-3',
    name: 'Bến Tây-Nam · Tím Thạch Anh',
    shortName: 'Lobby TN',
    crystalColor: '#D9C2FF',
    crystalEmissive: '#9B5CFF',
    bannerColor: '#7F52D6',
  },
  4: {
    gateIndex: 4,
    dockId: 'lobby-4',
    name: 'Bến Đông-Nam · Vàng Kim',
    shortName: 'Lobby ĐN',
    crystalColor: '#FFF0A8',
    crystalEmissive: '#FFBB2E',
    bannerColor: '#D99B26',
  },
};
