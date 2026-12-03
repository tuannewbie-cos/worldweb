import { SAVE_STORAGE_KEY } from './types';

/**
 * Storage abstraction layer for WorldWeb SaveManager.
 * Day 2 uses LocalStorageAdapter; Day 27 Tauri PC build can plug in a TauriFileStorageAdapter
 * implementing this exact interface without touching any store or game logic.
 */
export interface ISaveStorageAdapter {
  loadRaw(): Promise<string | null> | string | null;
  saveRaw(payload: string): Promise<void> | void;
  clear(): Promise<void> | void;
}

/**
 * Legacy scattered localStorage keys used prior to Day 2 centralized SaveManager.
 * Cleaned up automatically to avoid any stale key conflict.
 */
export const LEGACY_STORAGE_KEYS: readonly string[] = [
  'worldweb:archipelago-island-themes:v1',
  'worldweb:airship-fleet-tiers:v2',
  'worldweb:demo-economy:v2',
  'worldweb:demo-economy:v1',
  'worldweb:gacha-heroes:v2',
  'worldweb:gacha-roster:v1',
];

export class LocalStorageAdapter implements ISaveStorageAdapter {
  private readonly storageKey: string;

  constructor(storageKey: string = SAVE_STORAGE_KEY) {
    this.storageKey = storageKey;
  }

  loadRaw(): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(this.storageKey);
    } catch {
      return null;
    }
  }

  saveRaw(payload: string): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(this.storageKey, payload);
    } catch {
      // Ignore quota / privacy-mode errors gracefully without crashing the app
    }
  }

  clear(): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(this.storageKey);
    } catch {
      // Ignore storage access errors gracefully
    }
  }
}

export function clearLegacyStorageKeys(): void {
  if (typeof window === 'undefined') return;
  try {
    for (const key of LEGACY_STORAGE_KEYS) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage access errors gracefully
  }
}
