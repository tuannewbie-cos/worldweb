import { useWorldStore } from '@/store/useWorldStore';
import { useAirshipStore } from '@/features/airship/store/useAirshipStore';
import { useEconomyStore } from '@/features/shop/useEconomyStore';
import { useGachaStore } from '@/features/gacha/useGachaStore';
import {
  CURRENT_SAVE_VERSION,
  PLAYER_ISLAND_IDS,
  type SaveStatusSnapshot,
  type SaveValidationResult,
  type WorldWebSaveData,
} from './types';
import {
  clearLegacyStorageKeys,
  LocalStorageAdapter,
  type ISaveStorageAdapter,
} from './storageAdapter';
import { createDefaultSaveData, validateAndMigrateSave } from './migrations';

const AUTO_SAVE_DEBOUNCE_MS = 750;
const AUTO_SAVE_MAX_WAIT_MS = 3000;

type StatusListener = (status: SaveStatusSnapshot) => void;

class SaveManager {
  private adapter: ISaveStorageAdapter = new LocalStorageAdapter();
  private initialized = false;
  private isHydrating = false;
  private isDirty = false;
  private debounceTimer: number | null = null;
  private dirtySinceMs: number | null = null;
  private unsubscribers: Array<() => void> = [];
  private statusListeners = new Set<StatusListener>();
  private status: SaveStatusSnapshot = {
    saveVersion: CURRENT_SAVE_VERSION,
    lastSavedAt: null,
    hasSavedData: false,
  };

  setAdapter(adapter: ISaveStorageAdapter): void {
    this.adapter = adapter;
  }

  getStatus(): SaveStatusSnapshot {
    return this.status;
  }

  subscribeStatus(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    listener(this.status);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  private updateStatus(partial: Partial<SaveStatusSnapshot>): void {
    this.status = { ...this.status, ...partial };
    for (const listener of this.statusListeners) {
      listener(this.status);
    }
  }

  /**
   * Collects pure-JSON state from all stores; mid-flight ships safely dock at destination.
   */
  collectSnapshot(): WorldWebSaveData {
    const world = useWorldStore.getState();
    const airship = useAirshipStore.getState();
    const economy = useEconomyStore.getState();
    const gacha = useGachaStore.getState();

    const ships: WorldWebSaveData['airships']['ships'] = {
      'island-1': { tier: 3, dockId: 'island-1' },
      'island-2': { tier: 2, dockId: 'island-2' },
      'island-3': { tier: 1, dockId: 'island-3' },
      'island-4': { tier: 2, dockId: 'island-4' },
    };

    for (const id of PLAYER_ISLAND_IDS) {
      const unit = airship.ships[id];
      const dockId = unit.flight.status === 'docked' ? unit.flight.dockId : unit.flight.toDockId;
      ships[id] = { tier: unit.tier, dockId };
    }

    return {
      saveVersion: CURRENT_SAVE_VERSION,
      savedAt: new Date().toISOString(),
      world: {
        activeWorldId: world.activeWorldId,
        islandThemes: { ...world.islandThemes },
        islandFloorLevels: {
          'island-1': world.islandProgress['island-1'].floorLevel,
          'island-2': world.islandProgress['island-2'].floorLevel,
          'island-3': world.islandProgress['island-3'].floorLevel,
          'island-4': world.islandProgress['island-4'].floorLevel,
        },
        timeHours: Number(world.timeHours.toFixed(3)),
        isRaining: world.isRaining,
        isAutoOrbit: world.isAutoOrbit,
      },
      airships: {
        ships,
        selectedShipId: airship.selectedShipId,
        flightSpeedMultiplier: airship.flightSpeedMultiplier,
      },
      economy: {
        wallet: { ...economy.wallet },
        inventory: economy.inventory.map((item) => ({ ...item })),
      },
      gacha: {
        heroes: gacha.heroes.map((h) => ({ ...h, stats: { ...h.stats } })),
        totalPulls: gacha.totalPulls,
        recentPullHistory: gacha.pullHistory.map((e) => ({ ...e, heroIds: [...e.heroIds] })),
        adminRates: {
          weights: { ...gacha.weights },
          activePreset: gacha.activePreset,
        },
      },
      audio: {
        isMusicEnabled: world.isMusicEnabled,
        isAudioEnabled: world.isAudioEnabled,
        audioVolume: world.audioVolume,
      },
    };
  }

  hydrateStores(data: WorldWebSaveData): void {
    this.isHydrating = true;
    try {
      useWorldStore.getState().hydrateWorld({
        activeWorldId: data.world.activeWorldId,
        timeHours: data.world.timeHours,
        isRaining: data.world.isRaining,
        isAutoOrbit: data.world.isAutoOrbit,
        isAudioEnabled: data.audio.isAudioEnabled,
        isMusicEnabled: data.audio.isMusicEnabled,
        audioVolume: data.audio.audioVolume,
        islandThemes: data.world.islandThemes,
        islandFloorLevels: data.world.islandFloorLevels,
      });
      useAirshipStore.getState().hydrateAirships(data.airships);
      useEconomyStore.getState().hydrateEconomy(data.economy.wallet, data.economy.inventory);
      useGachaStore.getState().hydrateGacha({
        heroes: data.gacha.heroes,
        totalPulls: data.gacha.totalPulls,
        pullHistory: data.gacha.recentPullHistory,
        weights: data.gacha.adminRates.weights,
        activePreset: data.gacha.adminRates.activePreset,
      });
    } finally {
      this.isHydrating = false;
    }
  }

  private cancelPendingSave(): void {
    if (this.debounceTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.debounceTimer);
    }
    this.debounceTimer = null;
    this.dirtySinceMs = null;
    this.isDirty = false;
  }

  private scheduleAutoSave(): void {
    if (this.isHydrating || typeof window === 'undefined') return;
    const now = Date.now();
    this.isDirty = true;
    if (this.dirtySinceMs === null) this.dirtySinceMs = now;
    if (now - this.dirtySinceMs >= AUTO_SAVE_MAX_WAIT_MS) {
      this.saveNow();
      return;
    }
    if (this.debounceTimer !== null) window.clearTimeout(this.debounceTimer);
    this.debounceTimer = window.setTimeout(() => this.saveNow(), AUTO_SAVE_DEBOUNCE_MS);
  }

  saveNow(): WorldWebSaveData {
    this.cancelPendingSave();
    const snapshot = this.collectSnapshot();
    void this.adapter.saveRaw(JSON.stringify(snapshot));
    this.updateStatus({
      saveVersion: snapshot.saveVersion,
      lastSavedAt: snapshot.savedAt,
      hasSavedData: true,
    });
    return snapshot;
  }

  importSaveObject(raw: unknown): SaveValidationResult {
    const result = validateAndMigrateSave(raw);
    if (!result.ok) return result;

    this.cancelPendingSave();
    this.hydrateStores(result.data);
    const saved: WorldWebSaveData = { ...result.data, savedAt: new Date().toISOString() };
    void this.adapter.saveRaw(JSON.stringify(saved));
    clearLegacyStorageKeys();
    this.updateStatus({
      saveVersion: saved.saveVersion,
      lastSavedAt: saved.savedAt,
      hasSavedData: true,
    });
    return { ok: true, data: saved };
  }

  resetAllData(): WorldWebSaveData {
    this.cancelPendingSave();
    void this.adapter.clear();
    clearLegacyStorageKeys();
    const defaults = createDefaultSaveData();
    this.hydrateStores(defaults);
    this.updateStatus({
      saveVersion: CURRENT_SAVE_VERSION,
      lastSavedAt: null,
      hasSavedData: false,
    });
    return defaults;
  }

  private applyRawPayload(rawString: string | null): void {
    if (!rawString) return;
    try {
      const result = validateAndMigrateSave(JSON.parse(rawString));
      if (result.ok) {
        this.hydrateStores(result.data);
        this.updateStatus({
          saveVersion: result.data.saveVersion,
          lastSavedAt: result.data.savedAt,
          hasSavedData: true,
        });
      }
    } catch {
      // Ignore malformed stored JSON cleanly
    }
  }

  private attachStoreListeners(): void {
    const unsubWorld = useWorldStore.subscribe((n, p) => {
      if (
        n.activeWorldId !== p.activeWorldId ||
        n.islandThemes !== p.islandThemes ||
        n.islandProgress !== p.islandProgress ||
        n.isRaining !== p.isRaining ||
        n.isAutoOrbit !== p.isAutoOrbit ||
        n.isAudioEnabled !== p.isAudioEnabled ||
        n.isMusicEnabled !== p.isMusicEnabled ||
        n.audioVolume !== p.audioVolume ||
        Math.abs(n.timeHours - p.timeHours) >= 0.01
      ) {
        this.scheduleAutoSave();
      }
    });
    const unsubAirship = useAirshipStore.subscribe((n, p) => {
      if (
        n.ships !== p.ships ||
        n.selectedShipId !== p.selectedShipId ||
        n.flightSpeedMultiplier !== p.flightSpeedMultiplier
      ) {
        this.scheduleAutoSave();
      }
    });
    const unsubEconomy = useEconomyStore.subscribe((n, p) => {
      if (n.wallet !== p.wallet || n.inventory !== p.inventory) this.scheduleAutoSave();
    });
    const unsubGacha = useGachaStore.subscribe((n, p) => {
      if (
        n.heroes !== p.heroes ||
        n.totalPulls !== p.totalPulls ||
        n.pullHistory !== p.pullHistory ||
        n.weights !== p.weights ||
        n.activePreset !== p.activePreset
      ) {
        this.scheduleAutoSave();
      }
    });

    this.unsubscribers.push(unsubWorld, unsubAirship, unsubEconomy, unsubGacha);

    if (typeof window !== 'undefined') {
      const flush = () => {
        if (this.isDirty) this.saveNow();
      };
      const onVisibility = () => {
        if (document.visibilityState === 'hidden' && this.isDirty) this.saveNow();
      };
      window.addEventListener('beforeunload', flush);
      document.addEventListener('visibilitychange', onVisibility);
      this.unsubscribers.push(() => {
        window.removeEventListener('beforeunload', flush);
        document.removeEventListener('visibilitychange', onVisibility);
      });
    }
  }

  initialize(): void {
    if (this.initialized) return;
    this.initialized = true;
    clearLegacyStorageKeys();
    const rawOrPromise = this.adapter.loadRaw();
    if (rawOrPromise !== null && typeof rawOrPromise === 'object' && 'then' in rawOrPromise) {
      void rawOrPromise.then((raw) => {
        this.applyRawPayload(raw);
        this.attachStoreListeners();
      });
    } else {
      this.applyRawPayload(rawOrPromise);
      this.attachStoreListeners();
    }
  }
}

export const saveManager = new SaveManager();
