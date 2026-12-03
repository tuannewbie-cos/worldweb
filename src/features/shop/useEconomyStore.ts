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
  { itemId: 'talent-appraisal-stone', quantity: 5 },
  { itemId: 'star-ascension-essence', quantity: 4 },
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
  spendCurrency: (goldCost: number, gemsCost: number) => EconomyActionResult;
  consumeItem: (itemId: string, quantity: number) => boolean;
  getItemQuantity: (itemId: string) => number;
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

  spendCurrency: (goldCost, gemsCost) => {
    const { wallet } = get();
    if (wallet.gold < goldCost) {
      return {
        ok: false,
        message: `Cần ${goldCost.toLocaleString('vi-VN')} Vàng (hoặc bật Chế độ Admin miễn phí).`,
      };
    }
    if (wallet.gems < gemsCost) {
      return {
        ok: false,
        message: `Cần ${gemsCost.toLocaleString('vi-VN')} Tinh Thể (hoặc bật Chế độ Admin miễn phí).`,
      };
    }
    set({
      wallet: {
        ...wallet,
        gold: wallet.gold - goldCost,
        gems: wallet.gems - gemsCost,
      },
    });
    return { ok: true, message: 'Đã khấu trừ tài nguyên.' };
  },

  consumeItem: (itemId, quantity) => {
    const { inventory } = get();
    if (getQuantityFromList(inventory, itemId) < quantity) return false;
    set({ inventory: adjustInventoryQuantity(inventory, itemId, -quantity) });
    return true;
  },

  getItemQuantity: (itemId) => getQuantityFromList(get().inventory, itemId),

  hydrateEconomy: (wallet, inventory) =>
    set({
      wallet: { ...wallet },
      inventory: inventory.map((item) => ({ ...item })),
    }),
}));
