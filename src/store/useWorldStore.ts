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

const ISLAND_THEMES_STORAGE_KEY = 'worldweb:archipelago-island-themes:v1';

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

const VALID_THEME_IDS: readonly SmallIslandThemeId[] = ['japanese', 'roman', 'hobbit', 'meadow'];

function isValidThemeId(value: unknown): value is SmallIslandThemeId {
  return typeof value === 'string' && VALID_THEME_IDS.includes(value as SmallIslandThemeId);
}

function loadStoredIslandThemes(): Record<IslandSlotId, SmallIslandThemeId> {
  if (typeof window === 'undefined') return { ...DEFAULT_ISLAND_THEMES };
  try {
    const raw = window.localStorage.getItem(ISLAND_THEMES_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_ISLAND_THEMES };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_ISLAND_THEMES };
    const record = parsed as Record<string, unknown>;
    return {
      'island-1': isValidThemeId(record['island-1'])
        ? record['island-1']
        : DEFAULT_ISLAND_THEMES['island-1'],
      'island-2': isValidThemeId(record['island-2'])
        ? record['island-2']
        : DEFAULT_ISLAND_THEMES['island-2'],
      'island-3': isValidThemeId(record['island-3'])
        ? record['island-3']
        : DEFAULT_ISLAND_THEMES['island-3'],
      'island-4': isValidThemeId(record['island-4'])
        ? record['island-4']
        : DEFAULT_ISLAND_THEMES['island-4'],
    };
  } catch {
    return { ...DEFAULT_ISLAND_THEMES };
  }
}

function saveStoredIslandThemes(themes: Record<IslandSlotId, SmallIslandThemeId>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ISLAND_THEMES_STORAGE_KEY, JSON.stringify(themes));
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }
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
  isGachaModalOpen: boolean;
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
  setGachaModalOpen: (open: boolean) => void;
  setIslandTheme: (slotId: IslandSlotId, themeId: SmallIslandThemeId) => void;
  resetIslandThemes: () => void;
  showToast: (title: string, detail?: string) => void;
  clearToast: () => void;
}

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
  isWorldModalOpen: false,
  isInviteModalOpen: false,
  isThemePanelOpen: false,
  isAudioPanelOpen: false,
  isShopModalOpen: false,
  isGachaModalOpen: false,
  focusedIslandSlot: null,
  islandThemes: loadStoredIslandThemes(),
  islandProgress: { ...DEFAULT_ISLAND_PROGRESS },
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
    set({
      isWorldModalOpen: open,
      ...(open
        ? {
            isInviteModalOpen: false,
            isThemePanelOpen: false,
            isAudioPanelOpen: false,
            isShopModalOpen: false,
            isGachaModalOpen: false,
          }
        : {}),
    }),

  setInviteModalOpen: (open) =>
    set({
      isInviteModalOpen: open,
      ...(open
        ? {
            isWorldModalOpen: false,
            isThemePanelOpen: false,
            isAudioPanelOpen: false,
            isShopModalOpen: false,
            isGachaModalOpen: false,
          }
        : {}),
    }),

  setThemePanelOpen: (open, focusSlot = null) =>
    set({
      isThemePanelOpen: open,
      focusedIslandSlot: open ? focusSlot : null,
      ...(open
        ? {
            isWorldModalOpen: false,
            isInviteModalOpen: false,
            isAudioPanelOpen: false,
            isShopModalOpen: false,
            isGachaModalOpen: false,
          }
        : {}),
    }),

  setAudioPanelOpen: (open) =>
    set({
      isAudioPanelOpen: open,
      ...(open
        ? {
            isWorldModalOpen: false,
            isInviteModalOpen: false,
            isThemePanelOpen: false,
            isShopModalOpen: false,
            isGachaModalOpen: false,
          }
        : {}),
    }),

  setShopModalOpen: (open) =>
    set({
      isShopModalOpen: open,
      ...(open
        ? {
            isWorldModalOpen: false,
            isInviteModalOpen: false,
            isThemePanelOpen: false,
            isAudioPanelOpen: false,
            isGachaModalOpen: false,
          }
        : {}),
    }),

  setGachaModalOpen: (open) =>
    set({
      isGachaModalOpen: open,
      ...(open
        ? {
            isWorldModalOpen: false,
            isInviteModalOpen: false,
            isThemePanelOpen: false,
            isAudioPanelOpen: false,
            isShopModalOpen: false,
          }
        : {}),
    }),

  setIslandTheme: (slotId, themeId) =>
    set((state) => {
      const next = { ...state.islandThemes, [slotId]: themeId };
      saveStoredIslandThemes(next);
      return { islandThemes: next };
    }),

  resetIslandThemes: () => {
    const defaults = { ...DEFAULT_ISLAND_THEMES };
    saveStoredIslandThemes(defaults);
    set({ islandThemes: defaults });
  },

  showToast: (title, detail) => {
    toastSeq += 1;
    set({ toast: { id: toastSeq, title, detail } });
  },

  clearToast: () => set({ toast: null }),
}));
