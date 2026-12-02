export type CurrencyType = 'gold' | 'gems';

export type ShopItemCategory = 'ticket' | 'upgrade' | 'consumable' | 'gear';

export interface ShopItem {
  id: string;
  name: string;
  category: ShopItemCategory;
  categoryLabel: string;
  currency: CurrencyType;
  price: number;
  grantItemId?: string;
  grantQuantity: number;
  badgeText?: string;
  accentColor: string;
  description: string;
}

export type InventoryMap = Record<string, number>;
