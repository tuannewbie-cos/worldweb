import { useEffect, useState } from 'react';
import {
  Crosshair,
  Flame,
  Hammer,
  HeartPulse,
  Shield,
  Sparkles,
  Sword,
  Swords,
  Wand2,
  Zap,
} from 'lucide-react';
import type { HeroInstance, HeroRole, RarityStar } from '../types';
import { ELEMENT_META, TALENT_RANK_META } from '../talentSystem';
import { HeroFallbackPortrait } from './HeroFallbackPortrait';

interface FrameTheme {
  outerBg: string;
  innerBorder: string;
  crestBg: string;
  crestBorder: string;
  starColor: string;
  starGlow: string;
  ribbonBorder: string;
  ringStroke: string;
  outerShadow: string;
}

const STAR_FRAME_THEMES: Record<RarityStar, FrameTheme> = {
  1: {
    outerBg: 'linear-gradient(160deg, #525866 0%, #272B33 50%, #3E4451 100%)',
    innerBorder: '#64748B',
    crestBg: '#272C36',
    crestBorder: '#94A3B8',
    starColor: '#CBD5E1',
    starGlow: '0 0 6px rgba(203,213,225,0.45)',
    ribbonBorder: '#64748B',
    ringStroke: 'rgba(148, 163, 184, 0.28)',
    outerShadow: '0 8px 20px -8px rgba(15, 23, 42, 0.55)',
  },
  2: {
    outerBg: 'linear-gradient(160deg, #6B8B82 0%, #2C3E3B 50%, #4E6E66 100%)',
    innerBorder: '#7EA59A',
    crestBg: '#243533',
    crestBorder: '#9EC5BA',
    starColor: '#D1FAE5',
    starGlow: '0 0 8px rgba(167,243,208,0.65)',
    ribbonBorder: '#7EA59A',
    ringStroke: 'rgba(167, 243, 208, 0.3)',
    outerShadow: '0 8px 22px -8px rgba(20, 48, 42, 0.6)',
  },
  // 3★ Eolka signature: metallic silver filigree over dark celestial circles
  3: {
    outerBg: 'linear-gradient(160deg, #F1F5F9 0%, #94A3B8 34%, #E2E8F0 65%, #64748B 100%)',
    innerBorder: '#DCE4EE',
    crestBg: '#1C222D',
    crestBorder: '#E2E8F0',
    starColor: '#F8FAFC',
    starGlow: '0 0 10px rgba(241,245,249,0.95)',
    ribbonBorder: '#CBD5E1',
    ringStroke: 'rgba(226, 232, 240, 0.36)',
    outerShadow: '0 10px 26px -8px rgba(148, 163, 184, 0.55)',
  },
  4: {
    outerBg: 'linear-gradient(160deg, #D8B4FE 0%, #6D28D9 45%, #E2E8F0 78%, #581C87 100%)',
    innerBorder: '#C084FC',
    crestBg: '#281446',
    crestBorder: '#E9D5FF',
    starColor: '#E9D5FF',
    starGlow: '0 0 11px rgba(192,132,252,0.95)',
    ribbonBorder: '#C084FC',
    ringStroke: 'rgba(192, 132, 252, 0.38)',
    outerShadow: '0 12px 28px -8px rgba(124, 58, 237, 0.55)',
  },
  5: {
    outerBg: 'linear-gradient(155deg, #FEF08A 0%, #D97706 38%, #FDE047 68%, #92400E 100%)',
    innerBorder: '#FCD34D',
    crestBg: '#362109',
    crestBorder: '#FEF08A',
    starColor: '#FEF08A',
    starGlow: '0 0 12px rgba(250,204,21,0.98)',
    ribbonBorder: '#FBBF24',
    ringStroke: 'rgba(251, 191, 36, 0.4)',
    outerShadow: '0 12px 30px -8px rgba(217, 119, 6, 0.6)',
  },
  6: {
    outerBg: 'linear-gradient(145deg, #F43F5E 0%, #FACC15 36%, #38BDF8 68%, #9333EA 100%)',
    innerBorder: '#FDE047',
    crestBg: '#1D0D26',
    crestBorder: '#FDE047',
    starColor: '#FEF08A',
    starGlow: '0 0 14px rgba(56,189,248,0.95), 0 0 8px rgba(250,204,21,0.95)',
    ribbonBorder: '#F59E0B',
    ringStroke: 'rgba(56, 189, 248, 0.44)',
    outerShadow: '0 14px 34px -8px rgba(244, 63, 94, 0.65)',
  },
};

function RoleCrestIcon({ role, className }: { role: HeroRole; className?: string }) {
  switch (role) {
    case 'mage':
      return <Wand2 className={className} />;
    case 'swordsman':
      return <Sword className={className} />;
    case 'lancer':
      return <Sparkles className={className} />;
    case 'archer':
      return <Crosshair className={className} />;
    case 'assassin':
      return <Swords className={className} />;
    case 'tank':
      return <Shield className={className} />;
    case 'blacksmith':
      return <Hammer className={className} />;
    case 'support':
      return <HeartPulse className={className} />;
    case 'anomaly':
      return <Zap className={className} />;
  }
}

interface HeroCardProps {
  hero: HeroInstance;
  selected?: boolean;
  size?: 'grid' | 'detail';
  onClick?: () => void;
}

/**
 * Pick Me Up Eolka-style vertical 2:3 Hero Card with top-center metallic Role Crest,
 * dark celestial arcane rings, direct Wiki portrait support with seamless SVG fallback,
 * glowing 4-point star row, polygonal name banner, and 1★–6★ evolving metallic frames.
 */
export function HeroCard({ hero, selected = false, size = 'grid', onClick }: HeroCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [hero.portraitUrl]);

  const theme = STAR_FRAME_THEMES[hero.currentStar];
  const elem = ELEMENT_META[hero.element];
  const talentMeta = TALENT_RANK_META[hero.talentRank];
  const isYulnet = hero.id === 'yulnet';
  const showCustomImage = hero.portraitUrl.trim().length > 0 && !imgFailed;
  const isDetail = size === 'detail';

  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      style={{
        background: theme.outerBg,
        boxShadow: selected
          ? `0 0 0 2.5px #FFE8A3, ${theme.outerShadow}`
          : theme.outerShadow,
      }}
      className={`group relative aspect-[2/3] w-full rounded-[14px] p-[3px] transition-transform duration-200 ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''
      } ${isYulnet ? 'hero-yulnet-glitch' : ''}`}
    >
      {/* Inner Dark Arcane Frame */}
      <div
        className="relative flex h-full w-full flex-col overflow-hidden rounded-[11px] bg-[#0B0D12]"
        style={{ border: `1px solid ${theme.innerBorder}` }}
      >
        {/* Ornate Corner Filigree Brackets */}
        <span
          className="pointer-events-none absolute top-1.5 left-1.5 z-20 h-3 w-3 border-t-2 border-l-2 opacity-80"
          style={{ borderColor: theme.innerBorder }}
        />
        <span
          className="pointer-events-none absolute top-1.5 right-1.5 z-20 h-3 w-3 border-t-2 border-r-2 opacity-80"
          style={{ borderColor: theme.innerBorder }}
        />
        <span
          className="pointer-events-none absolute bottom-1.5 left-1.5 z-20 h-3 w-3 border-b-2 border-l-2 opacity-80"
          style={{ borderColor: theme.innerBorder }}
        />
        <span
          className="pointer-events-none absolute right-1.5 bottom-1.5 z-20 h-3 w-3 border-r-2 border-b-2 opacity-80"
          style={{ borderColor: theme.innerBorder }}
        />

        {/* Arcane Concentric Circles & Geometric Lattice Backdrop (Eolka signature) */}
        <svg
          viewBox="0 0 200 300"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <circle cx="100" cy="118" r="88" fill="none" stroke={theme.ringStroke} strokeWidth="1" />
          <circle
            cx="100"
            cy="118"
            r="68"
            fill="none"
            stroke={theme.ringStroke}
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <circle cx="100" cy="118" r="46" fill="none" stroke={theme.ringStroke} strokeWidth="0.9" />
          <line x1="12" y1="118" x2="188" y2="118" stroke={theme.ringStroke} strokeWidth="0.7" />
          <line x1="100" y1="22" x2="100" y2="215" stroke={theme.ringStroke} strokeWidth="0.7" />
          <polygon
            points="100,44 162,118 100,192 38,118"
            fill="none"
            stroke={theme.ringStroke}
            strokeWidth="0.8"
          />
        </svg>

        {/* Portrait Image (Wiki URL with no-referrer) or Stylized Vector Fallback */}
        <div className="relative flex-1 overflow-hidden">
          {showCustomImage ? (
            <img
              src={hero.portraitUrl}
              referrerPolicy="no-referrer"
              alt={hero.name}
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <HeroFallbackPortrait hero={hero} />
          )}

          {/* Subtle bottom vignette so stars & name ribbon always pop cleanly */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#090B10] via-[#090B10]/70 to-transparent" />
        </div>

        {/* Top-Right Talent Rank Badge (? when unrevealed) */}
        <div
          title={
            hero.talentRevealed
              ? `Thiên phú ${talentMeta.tierLabel} (Max ${hero.maxStarCap}★)`
              : 'Thiên phú chưa giám định (?)'
          }
          style={{
            backgroundColor: hero.talentRevealed ? talentMeta.badgeBg : '#1E2430',
            color: hero.talentRevealed ? talentMeta.badgeColor : '#94A3B8',
            borderColor: hero.talentRevealed ? talentMeta.badgeColor : '#475569',
          }}
          className={`absolute top-2 right-2 z-20 rounded-md border px-1.5 py-0.5 font-mono leading-none font-extrabold tracking-tight shadow-md ${
            isDetail ? 'text-[11px]' : 'text-[9px]'
          }`}
        >
          {hero.talentRevealed ? hero.talentRank : '?'}
        </div>

        {/* Top-Left On-Island indicator dot */}
        {hero.showOnIsland && hero.assignedIslandId && (
          <div
            title={`Đang hiện diện 3D trên Đảo ${hero.assignedIslandId.replace('island-', '')}`}
            className="absolute top-2 left-2 z-20 flex items-center gap-1 rounded-full border border-[#6EE7B7]/50 bg-[#0F241C]/85 px-1.5 py-0.5 text-[8px] font-bold text-[#A7F3D0]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
            <span>Đ{hero.assignedIslandId.replace('island-', '')}</span>
          </div>
        )}

        {/* Bottom Overlay: Star Row + Polygonal Name Ribbon */}
        <div className="relative z-20 flex flex-col items-center px-1.5 pb-2">
          {/* Glowing 4-Point Stars Row (like Eolka card) */}
          <div className="mb-1 flex items-center justify-center gap-0.5">
            {Array.from({ length: hero.currentStar }).map((_, idx) => (
              <span
                key={idx}
                style={{ color: theme.starColor, textShadow: theme.starGlow }}
                className={isDetail ? 'text-sm leading-none' : 'text-[11px] leading-none'}
              >
                ✦
              </span>
            ))}
          </div>

          {/* Polygonal Metallic-Bordered Bottom Name Ribbon Banner */}
          <div
            style={{
              borderColor: theme.ribbonBorder,
              clipPath: 'polygon(6% 0%, 94% 0%, 100% 50%, 94% 100%, 6% 100%, 0% 50%)',
            }}
            className="w-full border bg-gradient-to-b from-[#1A1F2B] to-[#0E1118] px-2.5 py-1 text-center shadow-inner"
          >
            <div
              className={`truncate font-extrabold tracking-[0.06em] uppercase text-[#F8FAFC] ${
                isDetail ? 'text-xs' : 'text-[9px]'
              }`}
            >
              {hero.name}
            </div>
          </div>
        </div>
      </div>

      {/* Top-Center Circular Metallic Role Crest Medallion + Element Dot */}
      <div
        style={{
          backgroundColor: theme.crestBg,
          borderColor: theme.crestBorder,
          boxShadow: '0 3px 10px rgba(0, 0, 0, 0.65)',
        }}
        className={`absolute top-0 left-1/2 z-30 flex -translate-x-1/2 -translate-y-1/3 items-center justify-center rounded-full border-2 text-[#F1F5F9] ${
          isDetail ? 'h-9 w-9' : 'h-7 w-7'
        }`}
      >
        <RoleCrestIcon role={hero.role} className={isDetail ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
        <span
          title={`Hệ ${elem.label}`}
          style={{ backgroundColor: elem.color }}
          className="absolute -right-0.5 -bottom-0.5 flex h-2.5 w-2.5 items-center justify-center rounded-full border border-[#0B0D12]"
        >
          {hero.element === 'fire' && <Flame className="h-1.5 w-1.5 text-white" />}
        </span>
      </div>
    </div>
  );
}
