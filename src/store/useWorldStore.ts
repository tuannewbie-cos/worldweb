import { create } from 'zustand';
import type {
  CameraPresetId,
  IslandProgressMeta,
  IslandSlotId,
  SmallIslandThemeId,
  TimePeriodId,
  ToastNotice,
} from '@/types/world';

const PERIOD_HOURS: Record<TimePeriodId, number> = {
  morning: 8.25,
  noon: 12.5,
  evening: 17.5,
  night: 22.0,
};

export const DEFAULT_ISLAND_THEMES: Record<IslandSlotId, SmallIslandThemeId> = {
  'island-1': 'japanese',
  'island-2': 'roman',
  'island-3': 'hobbit',
  'island-4': 'meadow',
};

export const DEFAULT_ISLAND_PROGRESS: Record<IslandSlotId, IslandProgressMeta> = {
  'island-1': { ownerLabel: 'Đảo Người Chơi 1', floorLevel: 1 },
  'island-2': { ownerLabel: 'Đảo Người Chơi 2', floorLevel: 1 },
  'island-3': { ownerLabel: 'Đảo Người Chơi 3', floorLevel: 1 },
  'island-4': { ownerLabel: 'Đảo Người Chơi 4', floorLevel: 1 },
};

export interface HydrateWorldPayload {
  activeWorldId: string;
  timeHours: number;
  isRaining: boolean;
  isAutoOrbit: boolean;
  isAudioEnabled: boolean;
  isMusicEnabled: boolean;
  audioVolume: number;
  islandThemes: Record<IslandSlotId, SmallIslandThemeId>;
  islandFloorLevels: Record<IslandSlotId, number>;
}

interface WorldStoreState {
  activeWorldId: string;
  timeHours: number;
  isPlayingCycle: boolean;
  isRaining: boolean;
  isAudioEnabled: boolean;
  isMusicEnabled: boolean;
  audioVolume: number;
  isAutoOrbit: boolean;
  isUiHidden: boolean;
  activeCameraPreset: CameraPresetId;
  cameraRequestId: number;
  isWorldModalOpen: boolean;
  isInviteModalOpen: boolean;
  isThemePanelOpen: boolean;
  isAudioPanelOpen: boolean;
  isShopModalOpen: boolean;
  isHeroHallModalOpen: boolean;
  isSaveModalOpen: boolean;
  focusedIslandSlot: IslandSlotId | null;
  islandThemes: Record<IslandSlotId, SmallIslandThemeId>;
  islandProgress: Record<IslandSlotId, IslandProgressMeta>;
  toast: ToastNotice | null;

  setActiveWorldId: (worldId: string) => void;
  setTimeHours: (hours: number) => void;
  advanceTimeHours: (deltaHours: number) => void;
  selectTimePeriod: (period: TimePeriodId) => void;
  togglePlayingCycle: () => void;
  toggleRain: () => void;
  toggleAudio: () => void;
  toggleMusic: () => void;
  setAudioVolume: (volume: number) => void;
  toggleAutoOrbit: () => void;
  setAutoOrbit: (value: boolean) => void;
  toggleUiHidden: () => void;
  selectCameraPreset: (preset: CameraPresetId) => void;
  setWorldModalOpen: (open: boolean) => void;
  setInviteModalOpen: (open: boolean) => void;
  setThemePanelOpen: (open: boolean, focusSlot?: IslandSlotId | null) => void;
  setAudioPanelOpen: (open: boolean) => void;
  setShopModalOpen: (open: boolean) => void;
  setHeroHallModalOpen: (open: boolean) => void;
  setSaveModalOpen: (open: boolean) => void;
  setIslandTheme: (slotId: IslandSlotId, themeId: SmallIslandThemeId) => void;
  resetIslandThemes: () => void;
  hydrateWorld: (payload: HydrateWorldPayload) => void;
  showToast: (title: string, detail?: string) => void;
  clearToast: () => void;
}

const CLOSED_MODALS = {
  isWorldModalOpen: false,
  isInviteModalOpen: false,
  isThemePanelOpen: false,
  isAudioPanelOpen: false,
  isShopModalOpen: false,
  isHeroHallModalOpen: false,
  isSaveModalOpen: false,
};

let toastSeq = 0;

export const useWorldStore = create<WorldStoreState>((set) => ({
  activeWorldId: 'archipelago',
  timeHours: 8.25,
  isPlayingCycle: false,
  isRaining: false,
  isAudioEnabled: false,
  isMusicEnabled: false,
  audioVolume: 0.7,
  isAutoOrbit: false,
  isUiHidden: false,
  activeCameraPreset: 'overview',
  cameraRequestId: 0,
  ...CLOSED_MODALS,
  focusedIslandSlot: null,
  islandThemes: { ...DEFAULT_ISLAND_THEMES },
  islandProgress: {
    'island-1': { ...DEFAULT_ISLAND_PROGRESS['island-1'] },
    'island-2': { ...DEFAULT_ISLAND_PROGRESS['island-2'] },
    'island-3': { ...DEFAULT_ISLAND_PROGRESS['island-3'] },
    'island-4': { ...DEFAULT_ISLAND_PROGRESS['island-4'] },
  },
  toast: null,

  setActiveWorldId: (worldId) =>
    set((state) => ({
      activeWorldId: worldId,
      activeCameraPreset: 'overview',
      cameraRequestId: state.cameraRequestId + 1,
      isThemePanelOpen: false,
      isAudioPanelOpen: false,
    })),

  setTimeHours: (hours) => {
    const normalized = ((hours % 24) + 24) % 24;
    set({ timeHours: normalized });
  },

  advanceTimeHours: (deltaHours) =>
    set((state) => ({
      timeHours: (((state.timeHours + deltaHours) % 24) + 24) % 24,
    })),

  selectTimePeriod: (period) =>
    set({
      timeHours: PERIOD_HOURS[period],
    }),

  togglePlayingCycle: () =>
    set((state) => ({ isPlayingCycle: !state.isPlayingCycle })),

  toggleRain: () =>
    set((state) => ({ isRaining: !state.isRaining })),

  toggleAudio: () =>
    set((state) => ({ isAudioEnabled: !state.isAudioEnabled })),

  toggleMusic: () =>
    set((state) => ({ isMusicEnabled: !state.isMusicEnabled })),

  setAudioVolume: (volume) =>
    set({ audioVolume: Math.max(0, Math.min(1, volume)) }),

  toggleAutoOrbit: () =>
    set((state) => ({ isAutoOrbit: !state.isAutoOrbit })),

  setAutoOrbit: (value) => set({ isAutoOrbit: value }),

  toggleUiHidden: () =>
    set((state) => ({ isUiHidden: !state.isUiHidden })),

  selectCameraPreset: (preset) =>
    set((state) => ({
      activeCameraPreset: preset,
      cameraRequestId: state.cameraRequestId + 1,
      isAutoOrbit: false,
    })),

  setWorldModalOpen: (open) =>
    set({ ...(open ? CLOSED_MODALS : {}), isWorldModalOpen: open }),

  setInviteModalOpen: (open) =>
    set({ ...(open ? CLOSED_MODALS : {}), isInviteModalOpen: open }),

  setThemePanelOpen: (open, focusSlot = null) =>
    set({
      ...(open ? CLOSED_MODALS : {}),
      isThemePanelOpen: open,
      focusedIslandSlot: open ? focusSlot : null,
    }),

  setAudioPanelOpen: (open) =>
    set({ ...(open ? CLOSED_MODALS : {}), isAudioPanelOpen: open }),

  setShopModalOpen: (open) =>
    set({ ...(open ? CLOSED_MODALS : {}), isShopModalOpen: open }),

  setHeroHallModalOpen: (open) =>
    set({ ...(open ? CLOSED_MODALS : {}), isHeroHallModalOpen: open }),

  setSaveModalOpen: (open) =>
    set({ ...(open ? CLOSED_MODALS : {}), isSaveModalOpen: open }),

  setIslandTheme: (slotId, themeId) =>
    set((state) => ({
      islandThemes: { ...state.islandThemes, [slotId]: themeId },
    })),

  resetIslandThemes: () => set({ islandThemes: { ...DEFAULT_ISLAND_THEMES } }),

  hydrateWorld: (payload) =>
    set((state) => {
      const worldChanged = state.activeWorldId !== payload.activeWorldId;
      return {
        activeWorldId: payload.activeWorldId,
        timeHours: ((payload.timeHours % 24) + 24) % 24,
        isRaining: payload.isRaining,
        isAutoOrbit: payload.isAutoOrbit,
        isAudioEnabled: payload.isAudioEnabled,
        isMusicEnabled: payload.isMusicEnabled,
        audioVolume: Math.max(0, Math.min(1, payload.audioVolume)),
        islandThemes: { ...payload.islandThemes },
        islandProgress: {
          'island-1': {
            ownerLabel: DEFAULT_ISLAND_PROGRESS['island-1'].ownerLabel,
            floorLevel: payload.islandFloorLevels['island-1'],
          },
          'island-2': {
            ownerLabel: DEFAULT_ISLAND_PROGRESS['island-2'].ownerLabel,
            floorLevel: payload.islandFloorLevels['island-2'],
          },
          'island-3': {
            ownerLabel: DEFAULT_ISLAND_PROGRESS['island-3'].ownerLabel,
            floorLevel: payload.islandFloorLevels['island-3'],
          },
          'island-4': {
            ownerLabel: DEFAULT_ISLAND_PROGRESS['island-4'].ownerLabel,
            floorLevel: payload.islandFloorLevels['island-4'],
          },
        },
        ...(worldChanged
          ? {
              activeCameraPreset: 'overview' as CameraPresetId,
              cameraRequestId: state.cameraRequestId + 1,
            }
          : {}),
      };
    }),

  showToast: (title, detail) => {
    toastSeq += 1;
    set({ toast: { id: toastSeq, title, detail } });
  },

  clearToast: () => set({ toast: null }),
}));
