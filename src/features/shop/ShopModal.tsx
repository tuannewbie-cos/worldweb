import { useState } from 'react';
import {
  Backpack,
  Coins,
  Gem,
  PlusCircle,
  Shield,
  ShoppingBag,
  Sparkles,
  Sword,
  Wrench,
  X,
} from 'lucide-react';
import { useWorldStore } from '@/store/useWorldStore';
import { useEconomyStore } from './useEconomyStore';
import { SHOP_ITEMS, getShopItemById } from './shopItems';
import type { ShopItemCategory } from './types';

function ItemCategoryIcon({ category }: { category: ShopItemCategory }) {
  if (category === 'hero') return <Sparkles className="h-4 w-4" />;
  if (category === 'upgrade') return <Wrench className="h-4 w-4" />;
  if (category === 'gear') return <Sword className="h-4 w-4" />;
  return <Shield className="h-4 w-4" />;
}

export function ShopModal() {
  const isOpen = useWorldStore((s) => s.isShopModalOpen);
  const setShopModalOpen = useWorldStore((s) => s.setShopModalOpen);
  const setHeroHallModalOpen = useWorldStore((s) => s.setHeroHallModalOpen);
  const showToast = useWorldStore((s) => s.showToast);

  const wallet = useEconomyStore((s) => s.wallet);
  const inventory = useEconomyStore((s) => s.inventory);
  const buyItem = useEconomyStore((s) => s.buyItem);
  const addDevCurrency = useEconomyStore((s) => s.addDevCurrency);

  const [activeTab, setActiveTab] = useState<'shop' | 'bag'>('shop');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  if (!isOpen) return null;

  const inventoryEntries = inventory.filter((entry) => entry.quantity > 0);
  const totalBagCount = inventoryEntries.reduce((sum, entry) => sum + entry.quantity, 0);
  const getOwnedCount = (id: string) =>
    inventoryEntries.find((entry) => entry.itemId === id)?.quantity ?? 0;

  const handleBuy = (itemId: string) => {
    const res = buyItem(itemId);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      showToast('Giao dịch thành công', res.message);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#2A2118]/55 p-3 backdrop-blur-sm sm:p-5"
      onClick={() => setShopModalOpen(false)}
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div
        className="paper-card flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border-2 border-[#C9A66B]/85"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFD5C0] bg-gradient-to-r from-[#F7F1E2] via-[#F4E9D3] to-[#EFE2C6] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#4A3A2B] text-[#FFE28A] shadow-sm">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold tracking-wider uppercase text-[#A06A32]">
                Pick Me Up · Xưởng Giao Dịch Sảnh Lobby
              </span>
              <h2 className="text-lg font-bold text-[#3E3125]">Cửa Hàng Vật Phẩm Demo</h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setHeroHallModalOpen(true)}
              className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[#9B6BFF]/40 bg-[#4A3A6E] px-3 py-1.5 text-xs font-semibold text-[#F4EEFF] transition hover:bg-[#3A2C59]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Sang Đại Sảnh Anh Hùng</span>
            </button>
            <button
              type="button"
              onClick={() => setShopModalOpen(false)}
              aria-label="Đóng Cửa Hàng"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#D4C3A3] bg-[#F7F3E9] text-[#5D4D3E] transition hover:bg-[#EAE0CC]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Wallet & Dev Top-up Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFD5C0]/80 bg-[#FBF7EE]/90 px-5 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-full border border-[#E5C57B] bg-[#FFF8E3] px-3 py-1 text-xs font-bold text-[#7A5212]">
              <Coins className="h-3.5 w-3.5 text-[#D99B26]" />
              <span className="tabular-nums">{wallet.gold.toLocaleString('vi-VN')}</span>
              <span className="font-medium text-[#9A7435]">Vàng</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-[#B9A4F2] bg-[#F5F0FF] px-3 py-1 text-xs font-bold text-[#523494]">
              <Gem className="h-3.5 w-3.5 text-[#8B5CF6]" />
              <span className="tabular-nums">{wallet.gems.toLocaleString('vi-VN')}</span>
              <span className="font-medium text-[#7656BD]">Tinh Thể</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              addDevCurrency();
              setFeedback({
                ok: true,
                text: 'Đã nạp Dev: +10.000 Vàng và +5.000 Tinh Thể vào ví!',
              });
            }}
            className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[#6E9375] bg-[#6E9375] px-3 py-1 text-xs font-semibold text-[#FBF8F1] shadow-xs transition hover:bg-[#5D8164] active:scale-95"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Dev: +10.000 Vàng / +5.000 Tinh Thể</span>
          </button>
        </div>

        {/* Tabs + Feedback */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-3">
          <div className="inline-flex rounded-xl bg-[#EAE1CF] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('shop')}
              className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTab === 'shop'
                  ? 'bg-[#4A3A2B] text-[#F7F3E9] shadow-xs'
                  : 'text-[#5D4D3E] hover:text-[#3E3125]'
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Gian Hàng ({SHOP_ITEMS.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bag')}
              className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTab === 'bag'
                  ? 'bg-[#4A3A2B] text-[#F7F3E9] shadow-xs'
                  : 'text-[#5D4D3E] hover:text-[#3E3125]'
              }`}
            >
              <Backpack className="h-3.5 w-3.5" />
              <span>Túi Đồ ({totalBagCount})</span>
            </button>
          </div>

          {feedback && (
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                feedback.ok
                  ? 'bg-[#E5F2E7] text-[#2F633B]'
                  : 'bg-[#FDE8E8] text-[#9B2C2C]'
              }`}
            >
              {feedback.text}
            </span>
          )}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === 'shop' ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {SHOP_ITEMS.map((item) => {
                const owned = getOwnedCount(item.grantItemId ?? item.id);
                const canAfford =
                  item.currency === 'gold'
                    ? wallet.gold >= item.price
                    : wallet.gems >= item.price;

                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#DFD5C0] bg-[#FBF7EE] p-3.5 shadow-xs transition hover:border-[#C8A165]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
                            style={{ backgroundColor: item.accentColor }}
                          >
                            <ItemCategoryIcon category={item.category} />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-[#3E3125]">{item.name}</h3>
                            <div className="mt-0.5 flex items-center gap-1.5">
                              <span className="text-[10px] font-medium text-[#7A6A59]">
                                {item.categoryLabel}
                              </span>
                              {item.badgeText && (
                                <span className="rounded-full bg-[#EFE5D1] px-2 py-0.5 text-[10px] font-semibold text-[#6C4F2E]">
                                  {item.badgeText}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {owned > 0 && (
                          <span className="shrink-0 rounded-full bg-[#EAE2D2] px-2 py-0.5 text-[10px] font-semibold text-[#5B4938]">
                            Đang có: {owned}
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-[#6E5F50]">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-[#E8DFCE] pt-2.5">
                      <div className="flex items-center gap-1 text-xs font-bold">
                        {item.currency === 'gold' ? (
                          <>
                            <Coins className="h-3.5 w-3.5 text-[#D99B26]" />
                            <span className="text-[#7A5212]">
                              {item.price.toLocaleString('vi-VN')} Vàng
                            </span>
                          </>
                        ) : (
                          <>
                            <Gem className="h-3.5 w-3.5 text-[#8B5CF6]" />
                            <span className="text-[#523494]">
                              {item.price.toLocaleString('vi-VN')} Tinh Thể
                            </span>
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleBuy(item.id)}
                        className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
                          canAfford
                            ? 'bg-[#4A3A2B] text-[#F7F3E9] hover:bg-[#3A2D21]'
                            : 'bg-[#E2D9C8] text-[#8E7F6F]'
                        }`}
                      >
                        Mua ngay
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : inventoryEntries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D6C9B1] bg-[#FBF7EE]/70 py-10 text-center text-sm text-[#7A6A59]">
              Túi đồ đang trống. Hãy mua vật phẩm mẫu ở tab Gian Hàng!
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {inventoryEntries.map(({ itemId, quantity }) => {
                const meta = getShopItemById(itemId);
                return (
                  <div
                    key={itemId}
                    className="flex items-center justify-between rounded-2xl border border-[#DFD5C0] bg-[#FBF7EE] p-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                        style={{ backgroundColor: meta?.accentColor ?? '#6E9375' }}
                      >
                        <ItemCategoryIcon category={meta?.category ?? 'consumable'} />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#3E3125]">
                          {meta?.name ?? itemId}
                        </div>
                        <div className="text-[11px] text-[#7A6A59]">
                          {meta?.categoryLabel ?? 'Vật phẩm'}
                        </div>
                      </div>
                    </div>

                    <span className="rounded-full bg-[#4A3A2B] px-3 py-1 text-xs font-bold tabular-nums text-[#FFE59E]">
                      x{quantity}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
