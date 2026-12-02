import type { IslandSlotId } from '@/types/world';

export type AirshipTierId = 1 | 2 | 3;

export type AirshipDockId = 'lobby' | IslandSlotId;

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
      lobbyGateIndex: 1 | 2 | 3 | 4;
    }
  | {
      status: 'flying';
      fromDockId: AirshipDockId;
      toDockId: AirshipDockId;
      fromLobbyGateIndex: 1 | 2 | 3 | 4;
      toLobbyGateIndex: 1 | 2 | 3 | 4;
      flightSeq: number;
    };
