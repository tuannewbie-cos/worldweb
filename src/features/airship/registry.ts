import type {
  AirshipDockId,
  AirshipId,
  AirshipTierConfig,
  AirshipTierId,
  LobbyGateId,
} from './types';
import type { IslandSlotId } from '@/types/world';

export const AIRSHIP_TIERS: AirshipTierConfig[] = [
  {
    id: 1,
    name: 'Thuyền Bay Gỗ Nhỏ',
    shortLabel: 'Mốc 1 · Gỗ Nhỏ (N1)',
    levelLabel: 'Lv.1',
    expectedDay: 1,
    dayTag: 'Ngày 1',
    scaleFactor: 0.45,
    cruiseSpeed: 0.072,
    cameraDistance: 13.5,
    description:
      'Chiếc thuyền gỗ khởi đầu mộc mạc với cặp cánh quạt gió, khoang lái hở và đèn lồng mũi tàu.',
  },
  {
    id: 2,
    name: 'Khinh Hạm Gỗ Đồng',
    shortLabel: 'Mốc 2 · Trung Cấp (N7)',
    levelLabel: 'Lv.2',
    expectedDay: 7,
    dayTag: 'Ngày 7',
    scaleFactor: 0.72,
    cruiseSpeed: 0.088,
    cameraDistance: 18.5,
    description:
      'Thân gỗ gia cố ốp đồng tối màu, cabin mái vòm đèn vàng, 2 cụm tua-bin kim loại và lõi năng lượng.',
  },
  {
    id: 3,
    name: 'Chiến Hạm Sừng Cừu',
    shortLabel: 'Mốc 3 · Chiến Hạm (N30)',
    levelLabel: 'Lv.3',
    expectedDay: 30,
    dayTag: 'Ngày 30',
    scaleFactor: 1.0,
    cruiseSpeed: 0.105,
    cameraDistance: 25.0,
    description:
      'Chiến hạm steampunk bọc giáp đồng vàng, đầu lâu sừng xoắn ở mũi, 4 tua-bin hạng nặng, tháp lõi xanh ngọc và khoang chỉ huy vòm bán nguyệt.',
  },
];

export const AIRSHIP_FLEET_ORDER: AirshipId[] = ['island-1', 'island-2', 'island-3', 'island-4'];

export const AIRSHIP_LOBBY_DOCKS: LobbyGateId[] = ['lobby-1', 'lobby-2', 'lobby-3', 'lobby-4'];

export const AIRSHIP_ISLAND_DOCKS: IslandSlotId[] = ['island-1', 'island-2', 'island-3', 'island-4'];

export const AIRSHIP_DOCK_LABELS: Record<AirshipDockId, string> = {
  'lobby-1': 'Lobby ĐB (Đỏ)',
  'lobby-2': 'Lobby TB (Ngọc)',
  'lobby-3': 'Lobby TN (Tím)',
  'lobby-4': 'Lobby ĐN (Vàng)',
  'island-1': 'Đảo 1',
  'island-2': 'Đảo 2',
  'island-3': 'Đảo 3',
  'island-4': 'Đảo 4',
};

export const AIRSHIP_DOCK_SHORT_LABELS: Record<AirshipDockId, string> = {
  'lobby-1': 'Lobby ĐB',
  'lobby-2': 'Lobby TB',
  'lobby-3': 'Lobby TN',
  'lobby-4': 'Lobby ĐN',
  'island-1': 'Đảo 1',
  'island-2': 'Đảo 2',
  'island-3': 'Đảo 3',
  'island-4': 'Đảo 4',
};

export function isLobbyDock(dockId: AirshipDockId): dockId is LobbyGateId {
  return dockId.startsWith('lobby-');
}

export function getAirshipTier(tierId: AirshipTierId): AirshipTierConfig {
  return AIRSHIP_TIERS.find((t) => t.id === tierId) ?? AIRSHIP_TIERS[2];
}
