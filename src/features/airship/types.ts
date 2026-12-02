import type { AirshipTierId, PlayerIslandId } from '@/types/game';

export type { AirshipTierId };

export type AirshipId = PlayerIslandId;

export type LobbyGateId = 'lobby-1' | 'lobby-2' | 'lobby-3' | 'lobby-4';

export type AirshipDockId = LobbyGateId | PlayerIslandId;

export type AirshipUnlockMode = 'preview' | 'daily';

export interface AirshipTierConfig {
  id: AirshipTierId;
  name: string;
  shortLabel: string;
  levelLabel: string;
  expectedDay: number;
  dayTag: string;
  scaleFactor: number;
  cruiseSpeed: number;
  cameraDistance: number;
  description: string;
}

export interface AirshipProgressState {
  daysActive: number;
  currentLevel: AirshipTierId;
  unlockMode: AirshipUnlockMode;
}

export type AirshipFlightState =
  | {
      status: 'docked';
      dockId: AirshipDockId;
    }
  | {
      status: 'flying';
      fromDockId: AirshipDockId;
      toDockId: AirshipDockId;
      flightSeq: number;
    };

export interface AirshipUnitState {
  id: AirshipId;
  homeIslandId: PlayerIslandId;
  label: string;
  accentColor: string;
  tier: AirshipTierId;
  tierChangeSeq: number;
  flight: AirshipFlightState;
}
