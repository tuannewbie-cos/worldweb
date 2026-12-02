import { create } from 'zustand';
import type { InventoryItem, WalletState } from '@/types/game';
import { getShopItemById } from './shopItems';

const ECONOMY_STORAGE_KEY = 'worldweb:demo-economy:v2';
const LEGACY_ECONOMY_STORAGE_KEY = 'worldweb:demo-economy:v1';

interface PersistedEconomy {
  wallet: WalletState;
  inventory: InventoryItem[];
}

const DEFAULT_ECONOMY: PersistedEconomy = {
  wallet: {
    gold: 25000,
    gems: 15000,
    materials: 0,
    food: 0,
  },
  inventory: [
    { itemId: 'summon-ticket-normal', quantity: 5 },
    { itemId: 'summon-ticket-premium', quantity: 10 },
    { itemId: 'starter-potion', quantity: 3 },
  ],
};

function sanitizeInventory(raw: unknown): InventoryItem[] {
  if (Array.isArray(raw)) {
    const merged = new Map<string, number>();
    raw.forEach((entry) => {
      if (!entry || typeof entry !== 'object') return;
      const rec = entry as Partial<InventoryItem>;
      if (typeof rec.itemId === 'string' && typeof rec.quantity === 'number' && rec.quantity > 0) {
        merged.set(rec.itemId, (merged.get(rec.itemId) ?? 0) + Math.floor(rec.quantity));
      }
    });
    return Array.from(merged.entries()).map(([itemId, quantity]) => ({ itemId, quantity }));
  }

  // Graceful migration from Day 0 Record<string, number> inventory format
  if (raw && typeof raw === 'object') {
    return Object.entries(raw as Record<string, unknown>)
      .filter(([, v]) => typeof v === 'number' && v > 0)
      .map(([itemId, v]) => ({ itemId, quantity: Math.floor(v as number) }));
  }

  return DEFAULT_ECONOMY.inventory.map((i) => ({ ...i }));
}

function loadEconomy(): PersistedEconomy {
  if (typeof window === 'undefined') {
    return {
      wallet: { ...DEFAULT_ECONOMY.wallet },
      inventory: DEFAULT_ECONOMY.inventory.map((i) => ({ ...i })),
    };
  }
  try {
    const rawV2 = window.localStorage.getItem(ECONOMY_STORAGE_KEY);
    if (rawV2) {
      const parsed: unknown = JSON.parse(rawV2);
      if (parsed && typeof parsed === 'object') {
        const rec = parsed as Record<string, unknown>;
        const w = (rec.wallet && typeof rec.wallet === 'object'
          ? rec.wallet
          : {}) as Partial<WalletState>;
        return {
          wallet: {
            gold: typeof w.gold === 'number' && Number.isFinite(w.gold) ? w.gold : DEFAULT_ECONOMY.wallet.gold,
            gems: typeof w.gems === 'number' && Number.isFinite(w.gems) ? w.gems : DEFAULT_ECONOMY.wallet.gems,
            materials: typeof w.materials === 'number' && Number.isFinite(w.materials) ? w.materials : 0,
            food: typeof w.food === 'number' && Number.isFinite(w.food) ? w.food : 0,
          },
          inventory: sanitizeInventory(rec.inventory),
        };
      }
    }

    // Migrate from Day 0 v1 key if present
    const rawV1 = window.localStorage.getItem(LEGACY_ECONOMY_STORAGE_KEY);
    if (rawV1) {
      const parsed: unknown = JSON.parse(rawV1);
      if (parsed && typeof parsed === 'object') {
        const rec = parsed as Record<string, unknown>;
        const migrated: PersistedEconomy = {
          wallet: {
            gold:
              typeof rec.gold === 'number' && Number.isFinite(rec.gold)
                ? rec.gold
                : DEFAULT_ECONOMY.wallet.gold,
            gems:
              typeof rec.gems === 'number' && Number.isFinite(rec.gems)
                ? rec.gems
                : DEFAULT_ECONOMY.wallet.gems,
            materials: 0,
            food: 0,
          },
          inventory: sanitizeInventory(rec.inventory),
        };
        saveEconomy(migrated);
        return migrated;
      }
    }
  } catch {
    // Fall back to clean defaults
  }
  return {
    wallet: { ...DEFAULT_ECONOMY.wallet },
    inventory: DEFAULT_ECONOMY.inventory.map((i) => ({ ...i })),
  };
}

function saveEconomy(state: PersistedEconomy): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ECONOMY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function getQuantityFromList(inventory: InventoryItem[], itemId: string): number {
  return inventory.find((entry) => entry.itemId === itemId)?.quantity ?? 0;
}

function adjustInventoryQuantity(
  inventory: InventoryItem[],
  itemId: string,
  delta: number,
): InventoryItem[] {
  const existing = inventory.find((entry) => entry.itemId === itemId);
  if (!existing) {
    if (delta <= 0) return inventory;
    return [...inventory, { itemId, quantity: delta }];
  }
  const nextQty = existing.quantity + delta;
  if (nextQty <= 0) {
    return inventory.filter((entry) => entry.itemId !== itemId);
  }
  return inventory.map((entry) =>
    entry.itemId === itemId ? { ...entry, quantity: nextQty } : entry,
  );
}

export interface EconomyActionResult {
  ok: boolean;
  message: string;
}

interface EconomyStoreState {
  wallet: WalletState;
  inventory: InventoryItem[];

  buyItem: (itemId: string) => EconomyActionResult;
  addDevCurrency: () => void;
  spendForGacha: (pulls: 1 | 10) => EconomyActionResult;
  getItemQuantity: (itemId: string) => number;
  getTotalTickets: () => number;
}

const initial = loadEconomy();

export const useEconomyStore = create<EconomyStoreState>((set, get) => ({
  wallet: initial.wallet,
  inventory: initial.inventory,

  buyItem: (itemId) => {
    const item = getShopItemById(itemId);
    if (!item) return { ok: false, message: 'Không tìm thấy vật phẩm.' };

    const { wallet, inventory } = get();
    if (item.currency === 'gold' && wallet.gold < item.price) {
      return { ok: false, message: 'Không đủ Vàng! Nhấn nút Dev để nạp thêm tài nguyên test.' };
    }
    if (item.currency === 'gems' && wallet.gems < item.price) {
      return { ok: false, message: 'Không đủ Tinh Thể! Nhấn nút Dev để nạp thêm tài nguyên test.' };
    }

    const nextWallet: WalletState = {
      ...wallet,
      gold: item.currency === 'gold' ? wallet.gold - item.price : wallet.gold,
      gems: item.currency === 'gems' ? wallet.gems - item.price : wallet.gems,
    };
    const targetId = item.grantItemId ?? item.id;
    const nextInventory = adjustInventoryQuantity(inventory, targetId, item.grantQuantity);

    saveEconomy({ wallet: nextWallet, inventory: nextInventory });
    set({ wallet: nextWallet, inventory: nextInventory });
    return {
      ok: true,
      message: `Đã mua ${item.name} (+${item.grantQuantity} vào Túi đồ)!`,
    };
  },

  addDevCurrency: () => {
    const { wallet, inventory } = get();
    const nextWallet: WalletState = {
      ...wallet,
      gold: wallet.gold + 10000,
      gems: wallet.gems + 5000,
    };
    saveEconomy({ wallet: nextWallet, inventory });
    set({ wallet: nextWallet });
  },

  spendForGacha: (pulls) => {
    const { wallet, inventory } = get();
    const prem = getQuantityFromList(inventory, 'summon-ticket-premium');
    const norm = getQuantityFromList(inventory, 'summon-ticket-normal');
    const totalTickets = prem + norm;

    // 1. Spend across combined ticket pool (Premium first, then Normal) when enough
    if (totalTickets >= pulls) {
      const usePrem = Math.min(prem, pulls);
      const useNorm = pulls - usePrem;
      let nextInventory = adjustInventoryQuantity(inventory, 'summon-ticket-premium', -usePrem);
      nextInventory = adjustInventoryQuantity(nextInventory, 'summon-ticket-normal', -useNorm);
      saveEconomy({ wallet, inventory: nextInventory });
      set({ inventory: nextInventory });
      return { ok: true, message: `Đã dùng ${pulls} Vé Triệu Hồi` };
    }

    // 2. Otherwise spend Gems (160 per pull)
    const gemCost = pulls * 160;
    if (wallet.gems >= gemCost) {
      const nextWallet: WalletState = { ...wallet, gems: wallet.gems - gemCost };
      saveEconomy({ wallet: nextWallet, inventory });
      set({ wallet: nextWallet });
      return { ok: true, message: `Đã dùng ${gemCost.toLocaleString('vi-VN')} Tinh Thể` };
    }

    return {
      ok: false,
      message: `Cần ${pulls} Vé hoặc ${gemCost.toLocaleString('vi-VN')} Tinh Thể. Nhấn nút Dev để nạp thêm!`,
    };
  },

  getItemQuantity: (itemId) => getQuantityFromList(get().inventory, itemId),

  getTotalTickets: () => {
    const inv = get().inventory;
    return (
      getQuantityFromList(inv, 'summon-ticket-premium') +
      getQuantityFromList(inv, 'summon-ticket-normal')
    );
  },
}));
