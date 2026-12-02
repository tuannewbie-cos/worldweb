import { create } from 'zustand';
import { AIRSHIP_FLEET_ORDER } from '../registry';
import type {
  AirshipDockId,
  AirshipId,
  AirshipProgressState,
  AirshipTierId,
  AirshipUnitState,
} from '../types';

const TIERS_STORAGE_KEY = 'worldweb:airship-fleet-tiers:v2';

const DEFAULT_SHIP_TIERS: Record<AirshipId, AirshipTierId> = {
  'island-1': 3,
  'island-2': 2,
  'island-3': 1,
  'island-4': 2,
};

const SHIP_META: Record<AirshipId, { label: string; accentColor: string }> = {
  'island-1': { label: 'Tàu Đảo 1', accentColor: '#E54D5E' },
  'island-2': { label: 'Tàu Đảo 2', accentColor: '#32C8DC' },
  'island-3': { label: 'Tàu Đảo 3', accentColor: '#9B6BFF' },
  'island-4': { label: 'Tàu Đảo 4', accentColor: '#F2B83B' },
};

function isValidTier(v: unknown): v is AirshipTierId {
  return v === 1 || v === 2 || v === 3;
}

function loadStoredTiers(): Record<AirshipId, AirshipTierId> {
  if (typeof window === 'undefined') return { ...DEFAULT_SHIP_TIERS };
  try {
    const raw = window.localStorage.getItem(TIERS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SHIP_TIERS };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_SHIP_TIERS };
    const rec = parsed as Record<string, unknown>;
    return {
      'island-1': isValidTier(rec['island-1']) ? rec['island-1'] : DEFAULT_SHIP_TIERS['island-1'],
      'island-2': isValidTier(rec['island-2']) ? rec['island-2'] : DEFAULT_SHIP_TIERS['island-2'],
      'island-3': isValidTier(rec['island-3']) ? rec['island-3'] : DEFAULT_SHIP_TIERS['island-3'],
      'island-4': isValidTier(rec['island-4']) ? rec['island-4'] : DEFAULT_SHIP_TIERS['island-4'],
    };
  } catch {
    return { ...DEFAULT_SHIP_TIERS };
  }
}

function saveStoredTiers(ships: Record<AirshipId, AirshipUnitState>): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: Record<AirshipId, AirshipTierId> = {
      'island-1': ships['island-1'].tier,
      'island-2': ships['island-2'].tier,
      'island-3': ships['island-3'].tier,
      'island-4': ships['island-4'].tier,
    };
    window.localStorage.setItem(TIERS_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors gracefully
  }
}

function createInitialFleet(): Record<AirshipId, AirshipUnitState> {
  const storedTiers = loadStoredTiers();
  const makeUnit = (id: AirshipId): AirshipUnitState => ({
    id,
    homeIslandId: id,
    label: SHIP_META[id].label,
    accentColor: SHIP_META[id].accentColor,
    tier: storedTiers[id],
    tierChangeSeq: 0,
    // Each of the 4 Player Islands spawns its own Airship docked at its home pier!
    flight: {
      status: 'docked',
      dockId: id,
    },
  });

  return {
    'island-1': makeUnit('island-1'),
    'island-2': makeUnit('island-2'),
    'island-3': makeUnit('island-3'),
    'island-4': makeUnit('island-4'),
  };
}

/**
 * Computes a deterministic non-overlapping parking slot index (0..3)
 * among all ships docked at or heading toward `dockId`.
 */
export function computeParkingSlot(
  ships: Record<AirshipId, AirshipUnitState>,
  shipId: AirshipId,
  dockId: AirshipDockId,
): number {
  const occupants = AIRSHIP_FLEET_ORDER.filter((id) => {
    const f = ships[id].flight;
    const assignedDock = f.status === 'docked' ? f.dockId : f.toDockId;
    return assignedDock === dockId;
  });
  const idx = occupants.indexOf(shipId);
  return idx >= 0 ? idx : 0;
}

interface AirshipStoreState {
  ships: Record<AirshipId, AirshipUnitState>;
  selectedShipId: AirshipId;
  flightSpeedMultiplier: number;
  progress: AirshipProgressState;
  isPanelExpanded: boolean;

  selectShip: (shipId: AirshipId) => void;
  selectShipTier: (shipId: AirshipId, tier: AirshipTierId) => void;
  setFlightSpeedMultiplier: (speed: number) => void;
  dispatchShipToDock: (shipId: AirshipId, targetDockId: AirshipDockId) => boolean;
  dispatchSelectedShipToDock: (targetDockId: AirshipDockId) => boolean;
  completeShipFlight: (shipId: AirshipId) => void;
  setPanelExpanded: (expanded: boolean) => void;
  togglePanelExpanded: () => void;
}

let flightCounter = 0;

export const useAirshipStore = create<AirshipStoreState>((set, get) => ({
  ships: createInitialFleet(),
  selectedShipId: 'island-1',
  flightSpeedMultiplier: 1.0,
  progress: {
    daysActive: 1,
    currentLevel: 1,
    unlockMode: 'preview',
  },
  isPanelExpanded: true,

  selectShip: (shipId) => set({ selectedShipId: shipId }),

  selectShipTier: (shipId, tier) =>
    set((state) => {
      const current = state.ships[shipId];
      const nextShips: Record<AirshipId, AirshipUnitState> = {
        ...state.ships,
        [shipId]: {
          ...current,
          tier,
          tierChangeSeq: current.tierChangeSeq + 1,
        },
      };
      saveStoredTiers(nextShips);
      return { ships: nextShips };
    }),

  setFlightSpeedMultiplier: (speed) =>
    set({
      flightSpeedMultiplier: Number(Math.max(0.25, Math.min(5.0, speed)).toFixed(2)),
    }),

  dispatchShipToDock: (shipId, targetDockId) => {
    const { ships } = get();
    const unit = ships[shipId];
    const currentDock =
      unit.flight.status === 'docked' ? unit.flight.dockId : unit.flight.toDockId;

    if (unit.flight.status === 'docked' && currentDock === targetDockId) {
      return false;
    }

    flightCounter += 1;
    set((state) => ({
      ships: {
        ...state.ships,
        [shipId]: {
          ...state.ships[shipId],
          flight: {
            status: 'flying',
            fromDockId: currentDock,
            toDockId: targetDockId,
            flightSeq: flightCounter,
          },
        },
      },
    }));
    return true;
  },

  dispatchSelectedShipToDock: (targetDockId) => {
    const { selectedShipId, dispatchShipToDock } = get();
    return dispatchShipToDock(selectedShipId, targetDockId);
  },

  completeShipFlight: (shipId) =>
    set((state) => {
      const unit = state.ships[shipId];
      if (unit.flight.status !== 'flying') return state;
      return {
        ships: {
          ...state.ships,
          [shipId]: {
            ...unit,
            flight: {
              status: 'docked',
              dockId: unit.flight.toDockId,
            },
          },
        },
      };
    }),

  setPanelExpanded: (expanded) => set({ isPanelExpanded: expanded }),
  togglePanelExpanded: () => set((state) => ({ isPanelExpanded: !state.isPanelExpanded })),
}));
