import { create } from 'zustand';
import type { PetSlot } from './types';

const INITIAL_ISLAND_MEADOW_SLOTS: PetSlot[] = [
  {
    id: 'meadow-plot-1',
    worldId: 'island-meadow',
    label: 'Ô đất #1 · Ven lối mòn',
    position: [2.75, 0.78, -0.35],
    rotationY: 0.25,
    stage: 'empty',
    pet: null,
  },
  {
    id: 'meadow-plot-2',
    worldId: 'island-meadow',
    label: 'Ô đất #2 · Góc hoa cỏ',
    position: [4.1, 0.78, -0.65],
    rotationY: -0.15,
    stage: 'empty',
    pet: null,
  },
  {
    id: 'meadow-plot-3',
    worldId: 'island-meadow',
    label: 'Ô đất #3 · Cạnh cây phong',
    position: [3.2, 0.78, -1.85],
    rotationY: 0.4,
    stage: 'empty',
    pet: null,
  },
  {
    id: 'meadow-plot-4',
    worldId: 'island-meadow',
    label: 'Ô đất #4 · Dưới tán thông',
    position: [4.55, 0.78, -2.05],
    rotationY: -0.35,
    stage: 'empty',
    pet: null,
  },
  {
    id: 'meadow-plot-5',
    worldId: 'island-meadow',
    label: 'Ô đất #5 · Bờ nắng ấm',
    position: [3.55, 0.78, 0.92],
    rotationY: 0.1,
    stage: 'empty',
    pet: null,
  },
];

interface PetStoreState {
  slots: PetSlot[];
  selectedSlotId: string | null;
  selectSlot: (slotId: string | null) => void;
}

export const usePetStore = create<PetStoreState>((set) => ({
  slots: INITIAL_ISLAND_MEADOW_SLOTS,
  selectedSlotId: null,
  selectSlot: (slotId) => set({ selectedSlotId: slotId }),
}));
