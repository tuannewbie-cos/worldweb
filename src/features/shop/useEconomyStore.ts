import { create } from 'zustand';
import type { InventoryItem, WalletState } from '@/types/game';
import { getShopItemById } from './shopItems';

export const DEFAULT_WALLET: WalletState = {
  gold: 25000,
  gems: 15000,
  materials: 0,
  food: 0,
};

export const DEFAULT_INVENTORY: readonly InventoryItem[] = [
  { itemId: 'summon-ticket-normal', quantity: 5 },
  { itemId: 'summon-ticket-premium', quantity: 10 },
  { itemId: 'starter-potion', quantity: 3 },
];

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
  hydrateEconomy: (wallet: WalletState, inventory: InventoryItem[]) => void;
}

export const useEconomyStore = create<EconomyStoreState>((set, get) => ({
  wallet: { ...DEFAULT_WALLET },
  inventory: DEFAULT_INVENTORY.map((i) => ({ ...i })),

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

    set({ wallet: nextWallet, inventory: nextInventory });
    return {
      ok: true,
      message: `Đã mua ${item.name} (+${item.grantQuantity} vào Túi đồ)!`,
    };
  },

  addDevCurrency: () => {
    const { wallet } = get();
    set({
      wallet: {
        ...wallet,
        gold: wallet.gold + 10000,
        gems: wallet.gems + 5000,
      },
    });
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
      set({ inventory: nextInventory });
      return { ok: true, message: `Đã dùng ${pulls} Vé Triệu Hồi` };
    }

    // 2. Otherwise spend Gems (160 per pull)
    const gemCost = pulls * 160;
    if (wallet.gems >= gemCost) {
      set({ wallet: { ...wallet, gems: wallet.gems - gemCost } });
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

  hydrateEconomy: (wallet, inventory) =>
    set({
      wallet: { ...wallet },
      inventory: inventory.map((item) => ({ ...item })),
    }),
}));
