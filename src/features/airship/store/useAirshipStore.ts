import { create } from 'zustand';
import { getGateIndexForIsland } from '../airshipRuntime';
import type {
  AirshipDockId,
  AirshipFlightState,
  AirshipProgressState,
  AirshipTierId,
} from '../types';

const TIER_STORAGE_KEY = 'worldweb:airship-tier:v1';

function loadStoredTier(): AirshipTierId {
  if (typeof window === 'undefined') return 1;
  try {
    const raw = window.localStorage.getItem(TIER_STORAGE_KEY);
    if (raw === '1') return 1;
    if (raw === '2') return 2;
    if (raw === '3') return 3;
    return 1;
  } catch {
    return 1;
  }
}

function saveStoredTier(tier: AirshipTierId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TIER_STORAGE_KEY, String(tier));
  } catch {
    // Ignore storage errors gracefully
  }
}

interface AirshipStoreState {
  selectedTier: AirshipTierId;
  tierChangeSeq: number;
  progress: AirshipProgressState;
  flight: AirshipFlightState;
  isPanelExpanded: boolean;

  selectTier: (tier: AirshipTierId) => void;
  dispatchToDock: (targetDockId: AirshipDockId, preferredLobbyGate?: 1 | 2 | 3 | 4) => boolean;
  completeFlight: () => void;
  setPanelExpanded: (expanded: boolean) => void;
  togglePanelExpanded: () => void;
}

let flightCounter = 0;

export const useAirshipStore = create<AirshipStoreState>((set, get) => ({
  selectedTier: loadStoredTier(),
  tierChangeSeq: 0,
  progress: {
    daysActive: 1,
    currentLevel: 1,
    unlockMode: 'preview',
  },
  flight: {
    status: 'docked',
    dockId: 'lobby',
    lobbyGateIndex: 4,
  },
  isPanelExpanded: true,

  selectTier: (tier) => {
    saveStoredTier(tier);
    set((state) => ({
      selectedTier: tier,
      tierChangeSeq: state.tierChangeSeq + 1,
    }));
  },

  dispatchToDock: (targetDockId, preferredLobbyGate) => {
    const { flight } = get();
    const currentDock = flight.status === 'docked' ? flight.dockId : flight.toDockId;
    const currentGate =
      flight.status === 'docked' ? flight.lobbyGateIndex : flight.toLobbyGateIndex;

    if (flight.status === 'docked' && currentDock === targetDockId) {
      if (targetDockId !== 'lobby' || !preferredLobbyGate || preferredLobbyGate === currentGate) {
        return false;
      }
    }

    // Pick facing Lobby gate when flying to Lobby from an island, or from Lobby to an island
    const fromGate: 1 | 2 | 3 | 4 =
      currentDock === 'lobby' ? currentGate : getGateIndexForIsland(currentDock);
    const toGate: 1 | 2 | 3 | 4 =
      targetDockId === 'lobby'
        ? (preferredLobbyGate ?? getGateIndexForIsland(currentDock))
        : getGateIndexForIsland(targetDockId);

    flightCounter += 1;
    set({
      flight: {
        status: 'flying',
        fromDockId: currentDock,
        toDockId: targetDockId,
        fromLobbyGateIndex: fromGate,
        toLobbyGateIndex: toGate,
        flightSeq: flightCounter,
      },
    });
    return true;
  },

  completeFlight: () => {
    const { flight } = get();
    if (flight.status !== 'flying') return;
    set({
      flight: {
        status: 'docked',
        dockId: flight.toDockId,
        lobbyGateIndex: flight.toLobbyGateIndex,
      },
    });
  },

  setPanelExpanded: (expanded) => set({ isPanelExpanded: expanded }),
  togglePanelExpanded: () => set((state) => ({ isPanelExpanded: !state.isPanelExpanded })),
}));
