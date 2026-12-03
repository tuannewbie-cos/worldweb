import { useState } from 'react';
import { Coins, Gem, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useWorldStore } from '@/store/useWorldStore';
import { useEconomyStore } from '@/features/shop/useEconomyStore';
import { useHeroStore } from '../store/useHeroStore';
import type { HeroElement } from '../types';
import { HeroCard } from './HeroCard';
import { HeroDetailPanel } from './HeroDetailPanel';

type StarFilter = 'all' | '1' | '2' | '3' | '4-5' | '6';
type ElementFilter = 'all' | HeroElement;

const STAR_FILTERS: ReadonlyArray<{ id: StarFilter; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: '1', label: '1★' },
  { id: '2', label: '2★' },
  { id: '3', label: '3★' },
  { id: '4-5', label: '4★–5★' },
  { id: '6', label: '6★' },
];

const ELEMENT_FILTERS: ReadonlyArray<{ id: ElementFilter; label: string }> = [
  { id: 'all', label: 'Mọi hệ' },
  { id: 'fire', label: 'Lửa' },
  { id: 'lightning', label: 'Lôi' },
  { id: 'physical', label: 'Vật lý' },
  { id: 'support', label: 'Hỗ trợ' },
];

export function HeroHallModal() {
  const isOpen = useWorldStore((s) => s.isHeroHallModalOpen);
  const isUiHidden = useWorldStore((s) => s.isUiHidden);
  const setHeroHallModalOpen = useWorldStore((s) => s.setHeroHallModalOpen);

  const wallet = useEconomyStore((s) => s.wallet);
  const heroes = useHeroStore((s) => s.heroes);
  const selectedHeroId = useHeroStore((s) => s.selectedHeroId);
  const isAdminFreeMode = useHeroStore((s) => s.isAdminFreeMode);
  const selectHero = useHeroStore((s) => s.selectHero);
  const setAdminFreeMode = useHeroStore((s) => s.setAdminFreeMode);

  const [starFilter, setStarFilter] = useState<StarFilter>('all');
  const [elementFilter, setElementFilter] = useState<ElementFilter>('all');

  if (!isOpen || isUiHidden) return null;

  const filteredHeroes = heroes.filter((hero) => {
    if (starFilter === '1' && hero.currentStar !== 1) return false;
    if (starFilter === '2' && hero.currentStar !== 2) return false;
    if (starFilter === '3' && hero.currentStar !== 3) return false;
    if (starFilter === '4-5' && hero.currentStar !== 4 && hero.currentStar !== 5) return false;
    if (starFilter === '6' && hero.currentStar !== 6) return false;
    if (elementFilter !== 'all' && hero.element !== elementFilter) return false;
    return true;
  });

  const selectedHero = heroes.find((h) => h.id === selectedHeroId) ?? heroes[0];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1E1712]/60 p-3 backdrop-blur-sm sm:p-5"
      onClick={() => setHeroHallModalOpen(false)}
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div
        className="paper-card flex h-[90dvh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border-2 border-[#C9A66B]/85"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFD5C0] bg-gradient-to-r from-[#F7F1E2] via-[#F4E9D3] to-[#EFE2C6] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#27203A] text-[#E9D5FF] shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold tracking-wider uppercase text-[#7C4DFF]">
                Pick Me Up · Đại Sảnh Anh Hùng (HeroHall)
              </span>
              <h2 className="text-base font-extrabold text-[#3E3125] sm:text-lg">
                Sổ Tay & Quản Lý 19 Anh Hùng Nguyên Tác
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-full border border-[#E5C57B] bg-[#FFF8E3] px-2.5 py-1 text-[11px] font-bold text-[#7A5212]">
              <Coins className="h-3.5 w-3.5 text-[#D99B26]" />
              <span className="tabular-nums">{wallet.gold.toLocaleString('vi-VN')}</span>
            </div>
            <div className="flex items-center gap-1 rounded-full border border-[#B9A4F2] bg-[#F5F0FF] px-2.5 py-1 text-[11px] font-bold text-[#523494]">
              <Gem className="h-3.5 w-3.5 text-[#8B5CF6]" />
              <span className="tabular-nums">{wallet.gems.toLocaleString('vi-VN')}</span>
            </div>
            <button
              type="button"
              onClick={() => setAdminFreeMode(!isAdminFreeMode)}
              className={`flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                isAdminFreeMode
                  ? 'border-[#7C3AED] bg-[#5B21B6] text-white'
                  : 'border-[#D4C3A3] bg-[#F7F3E9] text-[#5D4D3E] hover:bg-[#EAE0CC]'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{isAdminFreeMode ? 'Admin: Miễn phí BẬT' : 'Chế độ Admin'}</span>
            </button>
            <button
              type="button"
              onClick={() => setHeroHallModalOpen(false)}
              aria-label="Đóng Đại Sảnh Anh Hùng"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#D4C3A3] bg-[#F7F3E9] text-[#5D4D3E] transition hover:bg-[#EAE0CC]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main Split Layout: Left Card Grid + Right Inspector */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[1.15fr_1fr]">
          {/* Left Pane: Filters + Eolka-style Hero Card Grid */}
          <div className="flex min-h-0 flex-col border-b border-[#DFD5C0] bg-[#EFE8D8]/65 lg:border-r lg:border-b-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFD5C0] bg-[#F8F3E8] px-4 py-2.5">
              <div className="flex flex-wrap items-center gap-1">
                {STAR_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStarFilter(f.id)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                      starFilter === f.id
                        ? 'bg-[#4A3A2B] text-[#F7F3E9]'
                        : 'bg-[#EAE1CF] text-[#5D4D3E] hover:bg-[#DFD4BE]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {ELEMENT_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setElementFilter(f.id)}
                    className={`cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                      elementFilter === f.id
                        ? 'bg-[#27203A] text-[#F3E8FF]'
                        : 'bg-[#EAE1CF] text-[#6E5F50] hover:bg-[#DFD4BE]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {filteredHeroes.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#CBBFA8] bg-[#FAF6EE]/80 py-12 text-center text-xs text-[#766655]">
                  Không có anh hùng nào khớp bộ lọc hiện tại.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-x-3 gap-y-5 pt-2 sm:grid-cols-3 md:grid-cols-4">
                  {filteredHeroes.map((hero) => (
                    <HeroCard
                      key={hero.id}
                      hero={hero}
                      selected={hero.id === selectedHero.id}
                      onClick={() => selectHero(hero.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Pane: Selected Hero Inspector */}
          <div className="min-h-0 overflow-y-auto bg-[#F7F3E9]/95 p-4 sm:p-5">
            {selectedHero && <HeroDetailPanel hero={selectedHero} />}
          </div>
        </div>
      </div>
    </div>
  );
}
