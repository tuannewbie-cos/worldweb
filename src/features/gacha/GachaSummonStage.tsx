import { useEffect, useState } from 'react';
import { FastForward, RotateCcw, Sparkles, Star, X } from 'lucide-react';
import { RARITY_META } from './heroPool';
import { HeroAvatarSvg } from './HeroAvatarSvg';
import type { GachaRollOutcome } from './useGachaStore';
import type { RarityStar } from './types';

interface GachaSummonStageProps {
  outcome: GachaRollOutcome;
  onClose: () => void;
  onPullAgain: (count: 1 | 10) => void;
}

const ANIMATION_DURATION_MS: Record<RarityStar, number> = {
  1: 1150,
  2: 1300,
  3: 1500,
  4: 1850,
  5: 2250,
  6: 2750,
};

const STAGE_TITLES: Record<RarityStar, string> = {
  1: 'Ánh Sáng Bạc Khởi Đầu...',
  2: 'Làn Gió Thảo Nguyên Phản Hồi...',
  3: 'Tia Sáng Lam Xuyên Tầng Mây!',
  4: 'Vòng Cổ Ngữ Sử Thi Khai Mở!',
  5: 'Cột Sáng Vàng Kim Huyền Thoại Giáng Lâm!',
  6: 'VẾT NỨT KHÔNG GIAN · THẦN THOẠI 6★ SSR+!',
};

/**
 * Dramatic 1★–6★ Summoning Animation Stage & Reveal Grid with Skip button.
 * Distinct tiered spectacle escalating from silver shimmer (1★) to
 * violet rune lightning (4★), golden light pillar (5★), and crimson-gold-prismatic
 * dimensional rift with screen shake (6★ Pick Me Up SSR+).
 */
export function GachaSummonStage({
  outcome,
  onClose,
  onPullAgain,
}: GachaSummonStageProps) {
  const [phase, setPhase] = useState<'animating' | 'reveal'>('animating');
  const peak = outcome.highestStar;
  const peakMeta = RARITY_META[peak];

  useEffect(() => {
    setPhase('animating');
    const timer = window.setTimeout(() => {
      setPhase('reveal');
    }, ANIMATION_DURATION_MS[peak]);
    return () => window.clearTimeout(timer);
  }, [outcome, peak]);

  const isMulti = outcome.heroes.length > 1;
  const newIdSet = new Set(outcome.newHeroIds);
  const shownNewIds = new Set<string>();

  return (
    <div
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden p-4 transition-colors duration-300 ${
        phase === 'animating' && peak === 6
          ? 'bg-[#090512]/96'
          : 'bg-[#120F1D]/90 backdrop-blur-md'
      }`}
    >
      {phase === 'animating' ? (
        <div
          className={`relative flex h-full w-full max-w-2xl flex-col items-center justify-center ${
            peak === 6 ? 'gacha-shake' : ''
          }`}
        >
          {/* Skip Button */}
          <button
            type="button"
            onClick={() => setPhase('reveal')}
            className="absolute top-3 right-3 z-20 flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
          >
            <FastForward className="h-3.5 w-3.5" />
            <span>Bỏ qua (Skip)</span>
          </button>

          {/* 5★ / 6★ Descending Pillar of Light */}
          {peak >= 5 && (
            <div
              className="gacha-pillar pointer-events-none absolute inset-y-0 w-44 blur-2xl"
              style={{
                background:
                  peak === 6
                    ? 'linear-gradient(180deg, rgba(244,63,94,0.85), rgba(253,224,71,0.9), rgba(56,232,255,0.85), rgba(192,132,252,0.85))'
                    : 'linear-gradient(180deg, rgba(251,191,36,0.2), rgba(253,224,71,0.95), rgba(245,158,11,0.3))',
              }}
            />
          )}

          {/* 6★ Dimensional Crack / Prismatic Rift Slash */}
          {peak === 6 && (
            <div
              className="gacha-prismatic-border pointer-events-none absolute h-2.5 w-[125%] -rotate-12 opacity-90 shadow-[0_0_60px_rgba(244,63,94,0.95)]"
            />
          )}

          {/* Concentric Arcane Summoning Circle */}
          <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
            {/* Outer ambient aura */}
            <div
              className="absolute inset-0 rounded-full opacity-55 blur-3xl"
              style={{
                background:
                  peak === 6
                    ? 'radial-gradient(circle, #fde047 0%, #f43f5e 45%, #7c3aed 85%)'
                    : `radial-gradient(circle, ${peakMeta.color} 0%, transparent 72%)`,
              }}
            />

            {/* Outer spinning rune ring */}
            <div
              className={`absolute inset-2 rounded-full border-2 border-dashed ${
                peak >= 5 ? 'gacha-spin-fast' : 'gacha-spin-slow'
              }`}
              style={{
                borderColor: peak === 6 ? '#FDE047' : peakMeta.borderColor,
                boxShadow: peakMeta.glowShadow,
              }}
            />

            {/* Inner geometric ring for 4★+ */}
            {peak >= 4 && (
              <div
                className="gacha-spin-slow absolute inset-9 rounded-3xl border-2 opacity-85"
                style={{
                  borderColor: peak === 6 ? '#38E8FF' : peakMeta.color,
                  boxShadow: peakMeta.glowShadow,
                }}
              />
            )}

            {/* Central Summoning Core Orb */}
            <div
              className={`relative z-10 flex h-24 w-24 items-center justify-center rounded-full border-2 text-white shadow-2xl ${
                peak === 6 ? 'gacha-prismatic-border border-white' : ''
              }`}
              style={
                peak === 6
                  ? undefined
                  : {
                      backgroundColor: peakMeta.color,
                      borderColor: '#FFFFFF',
                      boxShadow: peakMeta.glowShadow,
                    }
              }
            >
              <Sparkles className="h-11 w-11 animate-pulse" />
            </div>
          </div>

          {/* Tiered Hype Caption */}
          <div className="relative z-10 mt-6 text-center">
            <div
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-1 text-xs font-black tracking-wider uppercase text-white shadow-lg"
              style={{ backgroundColor: peakMeta.color }}
            >
              {Array.from({ length: peak }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" />
              ))}
              <span className="ml-1">{peakMeta.tierTag}</span>
            </div>
            <p className="mt-3 text-base font-extrabold tracking-wide text-white drop-shadow sm:text-xl">
              {STAGE_TITLES[peak]}
            </p>
          </div>
        </div>
      ) : (
        /* REVEAL GRID */
        <div className="paper-card flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border-2 border-[#C9A66B]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFD5C0] bg-gradient-to-r from-[#2B2038] via-[#3A2B4C] to-[#2B2038] px-5 py-3.5 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#FDE047]" />
              <div>
                <div className="text-[10px] font-semibold tracking-wider uppercase text-[#D8C9F2]">
                  Kết Quả Triệu Hồi · Bậc Cao Nhất {peakMeta.tierTag}
                </div>
                <h3 className="text-base font-bold">
                  {isMulti ? 'Triệu Hồi x10 Hoàn Tất!' : 'Triệu Hồi Anh Hùng Thành Công!'}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng kết quả triệu hồi"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto bg-[#F6EFE2] p-4 sm:p-5">
            <div
              className={`grid gap-3 ${
                isMulti
                  ? 'grid-cols-2 sm:grid-cols-5'
                  : 'mx-auto max-w-xs grid-cols-1'
              }`}
            >
              {outcome.heroes.map((hero, idx) => {
                const meta = RARITY_META[hero.stars];
                const isMythic = hero.stars === 6;
                const isNew = newIdSet.has(hero.id) && !shownNewIds.has(hero.id);
                if (isNew) shownNewIds.add(hero.id);

                return (
                  <div
                    key={`${hero.id}-${idx}`}
                    style={{ animationDelay: `${idx * 55}ms` }}
                    className={`gacha-card-enter relative rounded-2xl p-[2px] ${
                      isMythic ? 'gacha-prismatic-border shadow-xl' : ''
                    }`}
                  >
                    <div
                      className="flex h-full flex-col items-center rounded-[14px] bg-[#FBF7EE] p-3 text-center"
                      style={
                        isMythic
                          ? undefined
                          : {
                              border: `2px solid ${meta.borderColor}`,
                              boxShadow: hero.stars >= 4 ? meta.glowShadow : undefined,
                            }
                      }
                    >
                      {isNew && (
                        <span className="absolute top-2 right-2 rounded-full bg-[#E11D48] px-1.5 py-0.5 text-[9px] font-black text-white shadow-xs">
                          MỚI
                        </span>
                      )}

                      <div className="mb-1 flex items-center gap-0.5">
                        {Array.from({ length: hero.stars }).map((_, sIdx) => (
                          <Star
                            key={sIdx}
                            className="h-3 w-3 fill-current"
                            style={{ color: meta.color }}
                          />
                        ))}
                      </div>

                      <HeroAvatarSvg hero={hero} size={isMulti ? 72 : 108} />

                      <span
                        className="mt-2 rounded-full px-2 py-0.5 text-[9px] font-bold text-white"
                        style={{ backgroundColor: meta.color }}
                      >
                        {meta.tierTag} · {hero.role}
                      </span>

                      <div className="mt-1 text-xs font-extrabold text-[#3E3125]">
                        {hero.name}
                      </div>
                      <div className="text-[10px] font-medium text-[#7A6A59]">
                        {hero.title}
                      </div>

                      <div className="mt-2 grid w-full grid-cols-3 gap-1 rounded-lg bg-[#EFE7D6] px-1.5 py-1 text-[9px] font-bold text-[#4E3F31]">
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

                      {!isMulti && (
                        <p className="mt-2 text-[11px] leading-relaxed text-[#6A5A4B]">
                          {hero.description}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DFD5C0] bg-[#EFE7D6] px-5 py-3">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-[#CFC2AB] bg-[#FBF7EE] px-4 py-2 text-xs font-bold text-[#4E3F31] transition hover:bg-[#EAE0CC]"
            >
              Về Sảnh Gacha
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onPullAgain(1)}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#4A3A2B] px-3.5 py-2 text-xs font-bold text-[#F7F3E9] transition hover:bg-[#3A2D21] active:scale-95"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Quay tiếp x1</span>
              </button>
              <button
                type="button"
                onClick={() => onPullAgain(10)}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#D946EF] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110 active:scale-95"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Quay tiếp x10</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
