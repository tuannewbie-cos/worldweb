import { create } from 'zustand';
import { AIRSHIP_FLEET_ORDER } from '../registry';
import type {
  AirshipDockId,
  AirshipId,
  AirshipProgressState,
  AirshipTierId,
  AirshipUnitState,
} from '../types';

export const DEFAULT_SHIP_TIERS: Record<AirshipId, AirshipTierId> = {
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

function makeDockedUnit(
  id: AirshipId,
  tier: AirshipTierId,
  dockId: AirshipDockId = id,
): AirshipUnitState {
  return {
    id,
    homeIslandId: id,
    label: SHIP_META[id].label,
    accentColor: SHIP_META[id].accentColor,
    tier,
    tierChangeSeq: 0,
    flight: {
      status: 'docked',
      dockId,
    },
  };
}

export function createDefaultAirshipFleet(): Record<AirshipId, AirshipUnitState> {
  return {
    'island-1': makeDockedUnit('island-1', DEFAULT_SHIP_TIERS['island-1'], 'island-1'),
    'island-2': makeDockedUnit('island-2', DEFAULT_SHIP_TIERS['island-2'], 'island-2'),
    'island-3': makeDockedUnit('island-3', DEFAULT_SHIP_TIERS['island-3'], 'island-3'),
    'island-4': makeDockedUnit('island-4', DEFAULT_SHIP_TIERS['island-4'], 'island-4'),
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

export interface HydrateAirshipsPayload {
  ships: Record<AirshipId, { tier: AirshipTierId; dockId: AirshipDockId }>;
  selectedShipId: AirshipId;
  flightSpeedMultiplier: number;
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
  hydrateAirships: (payload: HydrateAirshipsPayload) => void;
  setPanelExpanded: (expanded: boolean) => void;
  togglePanelExpanded: () => void;
}

let flightCounter = 0;

export const useAirshipStore = create<AirshipStoreState>((set, get) => ({
  ships: createDefaultAirshipFleet(),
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
      return {
        ships: {
          ...state.ships,
          [shipId]: {
            ...current,
            tier,
            tierChangeSeq: current.tierChangeSeq + 1,
          },
        },
      };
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

  hydrateAirships: (payload) =>
    set({
      ships: {
        'island-1': makeDockedUnit('island-1', payload.ships['island-1'].tier, payload.ships['island-1'].dockId),
        'island-2': makeDockedUnit('island-2', payload.ships['island-2'].tier, payload.ships['island-2'].dockId),
        'island-3': makeDockedUnit('island-3', payload.ships['island-3'].tier, payload.ships['island-3'].dockId),
        'island-4': makeDockedUnit('island-4', payload.ships['island-4'].tier, payload.ships['island-4'].dockId),
      },
      selectedShipId: payload.selectedShipId,
      flightSpeedMultiplier: Number(
        Math.max(0.25, Math.min(5.0, payload.flightSpeedMultiplier)).toFixed(2),
      ),
    }),

  setPanelExpanded: (expanded) => set({ isPanelExpanded: expanded }),
  togglePanelExpanded: () => set((state) => ({ isPanelExpanded: !state.isPanelExpanded })),
}));
