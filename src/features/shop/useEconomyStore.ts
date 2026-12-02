import { create } from 'zustand';
import { getShopItemById } from './shopItems';
import type { InventoryMap } from './types';

const ECONOMY_STORAGE_KEY = 'worldweb:demo-economy:v1';

interface PersistedEconomy {
  gold: number;
  gems: number;
  inventory: InventoryMap;
}

const DEFAULT_ECONOMY: PersistedEconomy = {
  gold: 25000,
  gems: 15000,
  inventory: {
    'summon-ticket-normal': 5,
    'summon-ticket-premium': 10,
    'starter-potion': 3,
  },
};

function loadEconomy(): PersistedEconomy {
  if (typeof window === 'undefined') return { ...DEFAULT_ECONOMY };
  try {
    const raw = window.localStorage.getItem(ECONOMY_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_ECONOMY };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_ECONOMY };
    const rec = parsed as Record<string, unknown>;
    const gold = typeof rec.gold === 'number' && Number.isFinite(rec.gold) ? rec.gold : DEFAULT_ECONOMY.gold;
    const gems = typeof rec.gems === 'number' && Number.isFinite(rec.gems) ? rec.gems : DEFAULT_ECONOMY.gems;
    const inv: InventoryMap = {};
    if (rec.inventory && typeof rec.inventory === 'object') {
      Object.entries(rec.inventory as Record<string, unknown>).forEach(([k, v]) => {
        if (typeof v === 'number' && v > 0) inv[k] = Math.floor(v);
      });
    }
    return { gold, gems, inventory: inv };
  } catch {
    return { ...DEFAULT_ECONOMY };
  }
}

function saveEconomy(state: PersistedEconomy): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ECONOMY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export interface EconomyActionResult {
  ok: boolean;
  message: string;
}

interface EconomyStoreState {
  gold: number;
  gems: number;
  inventory: InventoryMap;

  buyItem: (itemId: string) => EconomyActionResult;
  addDevCurrency: () => void;
  spendForGacha: (pulls: 1 | 10) => EconomyActionResult;
  getTotalTickets: () => number;
}

const initial = loadEconomy();

export const useEconomyStore = create<EconomyStoreState>((set, get) => ({
  gold: initial.gold,
  gems: initial.gems,
  inventory: initial.inventory,

  buyItem: (itemId) => {
    const item = getShopItemById(itemId);
    if (!item) return { ok: false, message: 'Không tìm thấy vật phẩm.' };

    const { gold, gems, inventory } = get();
    if (item.currency === 'gold' && gold < item.price) {
      return { ok: false, message: 'Không đủ Vàng! Nhấn nút Dev để nạp thêm tài nguyên test.' };
    }
    if (item.currency === 'gems' && gems < item.price) {
      return { ok: false, message: 'Không đủ Tinh Thể! Nhấn nút Dev để nạp thêm tài nguyên test.' };
    }

    const nextGold = item.currency === 'gold' ? gold - item.price : gold;
    const nextGems = item.currency === 'gems' ? gems - item.price : gems;
    const targetId = item.grantItemId ?? item.id;
    const nextInventory: InventoryMap = {
      ...inventory,
      [targetId]: (inventory[targetId] ?? 0) + item.grantQuantity,
    };

    saveEconomy({ gold: nextGold, gems: nextGems, inventory: nextInventory });
    set({ gold: nextGold, gems: nextGems, inventory: nextInventory });
    return {
      ok: true,
      message: `Đã mua ${item.name} (+${item.grantQuantity} vào Túi đồ)!`,
    };
  },

  addDevCurrency: () => {
    const { gold, gems, inventory } = get();
    const nextGold = gold + 10000;
    const nextGems = gems + 5000;
    saveEconomy({ gold: nextGold, gems: nextGems, inventory });
    set({ gold: nextGold, gems: nextGems });
  },

  spendForGacha: (pulls) => {
    const { gold, gems, inventory } = get();
    const prem = inventory['summon-ticket-premium'] ?? 0;
    const norm = inventory['summon-ticket-normal'] ?? 0;
    const totalTickets = prem + norm;

    // 1. Spend across combined ticket pool (Premium first, then Normal) if enough
    if (totalTickets >= pulls) {
      const usePrem = Math.min(prem, pulls);
      const useNorm = pulls - usePrem;
      const nextInv: InventoryMap = {
        ...inventory,
        'summon-ticket-premium': prem - usePrem,
        'summon-ticket-normal': norm - useNorm,
      };
      saveEconomy({ gold, gems, inventory: nextInv });
      set({ inventory: nextInv });
      return { ok: true, message: `Đã dùng ${pulls} Vé Triệu Hồi` };
    }

    // 2. Otherwise spend Gems (160 per pull)
    const gemCost = pulls * 160;
    if (gems >= gemCost) {
      const nextGems = gems - gemCost;
      saveEconomy({ gold, gems: nextGems, inventory });
      set({ gems: nextGems });
      return { ok: true, message: `Đã dùng ${gemCost.toLocaleString('vi-VN')} Tinh Thể` };
    }

    return {
      ok: false,
      message: `Cần ${pulls} Vé hoặc ${gemCost.toLocaleString('vi-VN')} Tinh Thể. Nhấn nút Dev để nạp thêm!`,
    };
  },

  getTotalTickets: () => {
    const inv = get().inventory;
    return (inv['summon-ticket-premium'] ?? 0) + (inv['summon-ticket-normal'] ?? 0);
  },
}));
