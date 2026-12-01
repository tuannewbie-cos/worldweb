import { create } from 'zustand';
import type { CameraPresetId, TimePeriodId, ToastNotice } from '@/types/world';

const PERIOD_HOURS: Record<TimePeriodId, number> = {
  morning: 8.25,
  noon: 12.5,
  evening: 17.5,
  night: 22.0,
};

interface WorldStoreState {
  activeWorldId: string;
  timeHours: number;
  isPlayingCycle: boolean;
  isRaining: boolean;
  isAudioEnabled: boolean;
  isAutoOrbit: boolean;
  isUiHidden: boolean;
  activeCameraPreset: CameraPresetId;
  cameraRequestId: number;
  isWorldModalOpen: boolean;
  isInviteModalOpen: boolean;
  toast: ToastNotice | null;

  setActiveWorldId: (worldId: string) => void;
  setTimeHours: (hours: number) => void;
  advanceTimeHours: (deltaHours: number) => void;
  selectTimePeriod: (period: TimePeriodId) => void;
  togglePlayingCycle: () => void;
  toggleRain: () => void;
  toggleAudio: () => void;
  toggleAutoOrbit: () => void;
  setAutoOrbit: (value: boolean) => void;
  toggleUiHidden: () => void;
  selectCameraPreset: (preset: CameraPresetId) => void;
  setWorldModalOpen: (open: boolean) => void;
  setInviteModalOpen: (open: boolean) => void;
  showToast: (title: string, detail?: string) => void;
  clearToast: () => void;
}

let toastSeq = 0;

export const useWorldStore = create<WorldStoreState>((set) => ({
  activeWorldId: 'island-meadow',
  timeHours: 8.25,
  isPlayingCycle: false,
  isRaining: false,
  isAudioEnabled: false,
  isAutoOrbit: false,
  isUiHidden: false,
  activeCameraPreset: 'overview',
  cameraRequestId: 0,
  isWorldModalOpen: false,
  isInviteModalOpen: false,
  toast: null,

  setActiveWorldId: (worldId) => set({ activeWorldId: worldId }),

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
    set({ isWorldModalOpen: open, ...(open ? { isInviteModalOpen: false } : {}) }),

  setInviteModalOpen: (open) =>
    set({ isInviteModalOpen: open, ...(open ? { isWorldModalOpen: false } : {}) }),

  showToast: (title, detail) => {
    toastSeq += 1;
    set({ toast: { id: toastSeq, title, detail } });
  },

  clearToast: () => set({ toast: null }),
}));
