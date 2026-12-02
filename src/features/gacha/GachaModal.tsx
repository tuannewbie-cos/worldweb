import { useMemo, useState } from 'react';
import {
  BookOpen,
  Gem,
  MapPin,
  PlusCircle,
  ShoppingBag,
  Sparkles,
  Star,
  Ticket,
  X,
} from 'lucide-react';
import type { PlayerIslandId } from '@/types/game';
import { useWorldStore } from '@/store/useWorldStore';
import { useEconomyStore } from '@/features/shop/useEconomyStore';
import { HERO_POOL, RARITY_META } from './heroPool';
import { HeroAvatarSvg } from './HeroAvatarSvg';
import { AdminRatePanel } from './AdminRatePanel';
import { GachaSummonStage } from './GachaSummonStage';
import { type GachaRollOutcome, useGachaStore } from './useGachaStore';

function resolveDefaultAssignIsland(preset: string): PlayerIslandId {
  if (
    preset === 'island-1' ||
    preset === 'island-2' ||
    preset === 'island-3' ||
    preset === 'island-4'
  ) {
    return preset;
  }
  return 'island-1';
}

export function GachaModal() {
  const isOpen = useWorldStore((s) => s.isGachaModalOpen);
  const activeCameraPreset = useWorldStore((s) => s.activeCameraPreset);
  const setGachaModalOpen = useWorldStore((s) => s.setGachaModalOpen);
  const setShopModalOpen = useWorldStore((s) => s.setShopModalOpen);
  const showToast = useWorldStore((s) => s.showToast);

  const wallet = useEconomyStore((s) => s.wallet);
  const inventory = useEconomyStore((s) => s.inventory);
  const spendForGacha = useEconomyStore((s) => s.spendForGacha);
  const addDevCurrency = useEconomyStore((s) => s.addDevCurrency);

  const heroes = useGachaStore((s) => s.heroes);
  const totalPulls = useGachaStore((s) => s.totalPulls);
  const rollHeroes = useGachaStore((s) => s.rollHeroes);

  const [activeTab, setActiveTab] = useState<'summon' | 'roster'>('summon');
  const [activeOutcome, setActiveOutcome] = useState<GachaRollOutcome | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Aggregate unique hero instances by templateId for the Codex / Roster view
  const ownedSummary = useMemo(() => {
    const map = new Map<string, { count: number; assignedIslandId: PlayerIslandId }>();
    heroes.forEach((entity) => {
      const prev = map.get(entity.templateId);
      if (!prev) {
        map.set(entity.templateId, { count: 1, assignedIslandId: entity.assignedIslandId });
      } else {
        map.set(entity.templateId, {
          count: prev.count + 1,
          assignedIslandId: entity.assignedIslandId,
        });
      }
    });
    return map;
  }, [heroes]);

  if (!isOpen) return null;

  const premTickets =
    inventory.find((i) => i.itemId === 'summon-ticket-premium')?.quantity ?? 0;
  const normTickets =
    inventory.find((i) => i.itemId === 'summon-ticket-normal')?.quantity ?? 0;
  const totalTickets = premTickets + normTickets;
  const ownedTemplateCount = ownedSummary.size;
  const targetIslandId = resolveDefaultAssignIsland(activeCameraPreset);
  const targetIslandLabel = `Đảo ${targetIslandId.replace('island-', '')}`;

  const handleSummon = (count: 1 | 10) => {
    const payment = spendForGacha(count);
    if (!payment.ok) {
      setNotice(payment.message);
      showToast('Không đủ tài nguyên triệu hồi', payment.message);
      return;
    }
    setNotice(null);
    const outcome = rollHeroes(count, targetIslandId);
    setActiveOutcome(outcome);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-40 flex items-center justify-center bg-[#181226]/65 p-3 backdrop-blur-sm sm:p-5"
        onClick={() => setGachaModalOpen(false)}
        onWheel={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div
          className="paper-card flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border-2 border-[#B69CE8]/80"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFD5C0] bg-gradient-to-r from-[#291E3D] via-[#3B2A5A] to-[#291E3D] px-5 py-4 text-white">
            <div className="flex items-center gap-2.5">
              <div className="gacha-prismatic-border flex h-10 w-10 items-center justify-center rounded-2xl p-[2px]">
                <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-[#241A36] text-[#FDE047]">
                  <Sparkles className="h-5 w-5" />
                </div>
              </div>
              <div>
                <span className="text-[10px] font-bold tracking-wider uppercase text-[#D8C2FF]">
                  Pick Me Up · Đài Triệu Hồi Cổ Ngữ 1★–6★
                </span>
                <h2 className="text-lg font-bold">Sảnh Triệu Hồi Anh Hùng</h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShopModalOpen(true)}
                className="flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-[#FFF4D1] transition hover:bg-white/20"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Cửa Hàng</span>
              </button>
              <button
                type="button"
                onClick={() => setGachaModalOpen(false)}
                aria-label="Đóng Sảnh Gacha"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Resource & Tab Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFD5C0]/80 bg-[#FBF7EE] px-5 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl bg-[#EAE1CF] p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('summon')}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    activeTab === 'summon'
                      ? 'bg-[#4A3A2B] text-[#F7F3E9]'
                      : 'text-[#5D4D3E] hover:text-[#3E3125]'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Đài Triệu Hồi</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('roster')}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    activeTab === 'roster'
                      ? 'bg-[#4A3A2B] text-[#F7F3E9]'
                      : 'text-[#5D4D3E] hover:text-[#3E3125]'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>
                    Kho Anh Hùng ({ownedTemplateCount}/{HERO_POOL.length} · {heroes.length} thẻ)
                  </span>
                </button>
              </div>

              <span className="rounded-full bg-[#EFE7D6] px-2.5 py-1 text-[11px] font-semibold text-[#6E5F50]">
                Tổng lượt quay: <strong className="text-[#3E3125]">{totalPulls}</strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-full border border-[#B9A4F2] bg-[#F5F0FF] px-2.5 py-1 text-xs font-bold text-[#523494]">
                <Ticket className="h-3.5 w-3.5 text-[#7C3AED]" />
                <span>{totalTickets} Vé</span>
              </div>
              <div className="flex items-center gap-1 rounded-full border border-[#B9A4F2] bg-[#F5F0FF] px-2.5 py-1 text-xs font-bold text-[#523494]">
                <Gem className="h-3.5 w-3.5 text-[#8B5CF6]" />
                <span className="tabular-nums">{wallet.gems.toLocaleString('vi-VN')}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  addDevCurrency();
                  setNotice('Đã nạp Dev: +10.000 Vàng & +5.000 Tinh Thể!');
                }}
                className="flex cursor-pointer items-center gap-1 rounded-full bg-[#6E9375] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#5D8164] active:scale-95"
              >
                <PlusCircle className="h-3 w-3" />
                <span>Dev +Tài nguyên</span>
              </button>
            </div>
          </div>

          {/* Main Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5">
            {activeTab === 'summon' ? (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.15fr_0.95fr]">
                {/* Left Column: Summon Altar Banner + Pull x1 / x10 Buttons */}
                <div className="flex flex-col justify-between rounded-3xl border border-[#3E2E5E] bg-gradient-to-br from-[#1C142B] via-[#2B1D45] to-[#1A1833] p-5 text-white shadow-lg">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-[#F43F5E]/25 px-3 py-1 text-[10px] font-bold text-[#FDA4AF]">
                        Banner Vĩnh Cửu · 22 Anh Hùng (1★ → 6★)
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#D8CCF2]">
                        <MapPin className="h-3 w-3 text-[#7CF4FF]" />
                        <span>Gán về: {targetIslandLabel}</span>
                      </span>
                    </div>

                    <h3 className="mt-3 text-xl font-extrabold tracking-tight sm:text-2xl">
                      Triệu Hồi Từ Tháp Thử Thách
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#D8CCF2]">
                      Thử vận may với tỉ lệ khắc nghiệt chuẩn <em>Pick Me Up</em> hoặc kéo ngay
                      <strong> Bảng Chỉnh Tỉ Lệ Admin</strong> bên cạnh (nhấn{' '}
                      <span className="font-bold text-[#FDE047]">Test 6★</span> để xem hiệu ứng
                      Thần Thoại SSR+ ngay lập tức).
                    </p>

                    {/* Featured 6★ Showcase Strip */}
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      {HERO_POOL.filter((h) => h.stars === 6).map((hero) => (
                        <div
                          key={hero.id}
                          className="gacha-prismatic-border rounded-2xl p-[1.5px]"
                        >
                          <div className="flex flex-col items-center rounded-[14px] bg-[#1E1530]/95 p-2 text-center">
                            <HeroAvatarSvg hero={hero} size={56} />
                            <div className="mt-1 text-[11px] font-bold text-[#FEF08A]">
                              {hero.name}
                            </div>
                            <div className="text-[9px] text-[#D8C2FF]">{hero.title}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5">
                    {notice && (
                      <div className="mb-3 rounded-xl bg-white/10 px-3 py-1.5 text-center text-xs font-semibold text-[#FDE68A]">
                        {notice}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleSummon(1)}
                        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-[#C4B5FD]/40 bg-white/12 px-4 py-3 text-white transition hover:bg-white/20 active:scale-[0.98]"
                      >
                        <span className="text-sm font-extrabold">Quay x1</span>
                        <span className="mt-0.5 text-[10px] text-[#E9D5FF]">
                          {totalTickets >= 1 ? 'Dùng 1 Vé Triệu Hồi' : '160 Tinh Thể'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSummon(10)}
                        className="gacha-prismatic-border cursor-pointer rounded-2xl p-[2px] shadow-lg transition hover:brightness-110 active:scale-[0.98]"
                      >
                        <div className="flex h-full w-full flex-col items-center justify-center rounded-[14px] bg-[#2D1A4C]/92 px-4 py-3 text-white">
                          <span className="flex items-center gap-1.5 text-sm font-extrabold text-[#FEF08A]">
                            <Sparkles className="h-4 w-4" />
                            <span>Quay x10</span>
                          </span>
                          <span className="mt-0.5 text-[10px] text-[#F5D0FE]">
                            {totalTickets >= 10 ? 'Dùng 10 Vé Triệu Hồi' : '1.600 Tinh Thể'}
                          </span>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Column: Always-Ready Admin Rate Sliders */}
                <AdminRatePanel />
              </div>
            ) : (
              /* ROSTER TAB (All 22 Demo Heroes sorted 6★ -> 1★ with assigned island badge) */
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {[...HERO_POOL]
                  .sort((a, b) => b.stars - a.stars)
                  .map((hero) => {
                    const owned = ownedSummary.get(hero.id);
                    const meta = RARITY_META[hero.stars];

                    return (
                      <div
                        key={hero.id}
                        className={`relative rounded-2xl border p-3 transition ${
                          owned
                            ? 'border-[#D5C6AA] bg-[#FBF7EE] shadow-xs'
                            : 'border-[#E2D9C8] bg-[#EFE8DA]/60 opacity-60 grayscale-[0.55]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: hero.stars }).map((_, idx) => (
                              <Star
                                key={idx}
                                className="h-3 w-3 fill-current"
                                style={{ color: meta.color }}
                              />
                            ))}
                          </div>
                          {owned ? (
                            <span className="rounded-full bg-[#4A3A2B] px-2 py-0.5 text-[10px] font-bold text-[#FFE28A]">
                              x{owned.count}
                            </span>
                          ) : (
                            <span className="text-[10px] font-medium text-[#8C7B6B]">Chưa có</span>
                          )}
                        </div>

                        <div className="mt-2 flex items-center gap-2.5">
                          <HeroAvatarSvg hero={hero} size={58} />
                          <div className="min-w-0">
                            <div className="truncate text-xs font-extrabold text-[#3E3125]">
                              {hero.name}
                            </div>
                            <div className="truncate text-[10px] font-medium text-[#7A6A59]">
                              {hero.title}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1">
                              <span
                                className="inline-block rounded-full px-2 py-0.5 text-[9px] font-bold text-white"
                                style={{ backgroundColor: meta.color }}
                              >
                                {hero.role}
                              </span>
                              {owned && (
                                <span className="rounded-full bg-[#EAE2D2] px-1.5 py-0.5 text-[9px] font-semibold text-[#5B4938]">
                                  Đảo {owned.assignedIslandId.replace('island-', '')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-[#EFE7D6] px-1.5 py-1 text-center text-[9px] font-bold text-[#4E3F31]">
                          <div className="flex flex-col leading-tight">
                            <span className="text-[8px] font-semibold text-[#8A7967]">ATK</span>
                            <span className="tabular-nums">{hero.stats.atk}</span>
                          </div>
                          <div className="flex flex-col leading-tight">
                            <span className="text-[8px] font-semibold text-[#8A7967]">HP</span>
                            <span className="tabular-nums">{hero.stats.hp}</span>
                          </div>
                          <div className="flex flex-col leading-tight">
                            <span className="text-[8px] font-semibold text-[#8A7967]">DEF</span>
                            <span className="tabular-nums">{hero.stats.def}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Animated 1★–6★ Summon Stage */}
      {activeOutcome && (
        <GachaSummonStage
          outcome={activeOutcome}
          onClose={() => setActiveOutcome(null)}
          onPullAgain={(count) => handleSummon(count)}
        />
      )}
    </>
  );
}
