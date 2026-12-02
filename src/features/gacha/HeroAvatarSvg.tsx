import type { GachaHero } from './types';

interface HeroAvatarSvgProps {
  hero: GachaHero;
  size?: number;
}

/**
 * Crisp stylized vector SVG portrait for each hero based on role & rarity palette.
 * Zero external image URLs so cards never fail or lag offline.
 */
export function HeroAvatarSvg({ hero, size = 84 }: HeroAvatarSvgProps) {
  const isMythic = hero.stars === 6;
  const isLegend = hero.stars >= 5;
  const gradId = `hero-bg-${hero.id}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className="shrink-0 drop-shadow-sm"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} cx="50%" cy="38%" r="65%">
          <stop offset="0%" stopColor={hero.secondaryColor} stopOpacity="0.95" />
          <stop offset="68%" stopColor={hero.primaryColor} stopOpacity="0.92" />
          <stop offset="100%" stopColor="#1E1826" stopOpacity="0.98" />
        </radialGradient>
      </defs>

      {/* Portrait medallion backdrop */}
      <rect x="4" y="4" width="92" height="92" rx="18" fill={`url(#${gradId})`} />

      {/* Arcane aura rings for 4★+ */}
      {hero.stars >= 4 && (
        <circle
          cx="50"
          cy="48"
          r="36"
          fill="none"
          stroke={isMythic ? '#FEF08A' : '#FFFFFF'}
          strokeOpacity={isLegend ? 0.55 : 0.35}
          strokeWidth={isMythic ? 2.2 : 1.5}
          strokeDasharray={isMythic ? '6 4' : '4 5'}
        />
      )}

      {/* Mythic 6★ radiant star burst behind silhouette */}
      {isMythic && (
        <polygon
          points="50,9 57,34 83,24 65,45 90,56 64,61 74,86 50,69 26,86 36,61 10,56 35,45 17,24 43,34"
          fill="#FFF4B8"
          fillOpacity="0.28"
        />
      )}

      {/* Stylized Hero Silhouette (Cloak + Shoulders + Head) */}
      <path
        d="M22 92 C24 68 34 58 50 58 C66 58 76 68 78 92 Z"
        fill="#231D2A"
        fillOpacity="0.88"
      />
      <path
        d="M32 92 L40 62 L50 68 L60 62 L68 92 Z"
        fill={hero.secondaryColor}
        fillOpacity="0.42"
      />
      <circle cx="50" cy="40" r="14" fill="#F8E7D2" />
      {/* Stylized hair/helm crown */}
      <path
        d="M35 39 C35 25 65 25 65 39 C61 32 39 32 35 39 Z"
        fill="#282132"
      />
      {/* Eyes */}
      <circle cx="45" cy="41" r="1.7" fill="#231D2A" />
      <circle cx="55" cy="41" r="1.7" fill="#231D2A" />

      {/* Role Emblem Weapon Motif */}
      {hero.role === 'Chiến binh' && (
        <g transform="translate(72, 22) rotate(22)">
          <rect x="-2.2" y="0" width="4.4" height="36" rx="2" fill="#FFF8E7" />
          <rect x="-7" y="28" width="14" height="3.5" rx="1.5" fill="#F59E0B" />
        </g>
      )}
      {hero.role === 'Pháp sư' && (
        <g transform="translate(74, 24)">
          <rect x="-1.8" y="8" width="3.6" height="44" rx="1.5" fill="#C49A52" />
          <polygon points="0,-2 7,8 0,18 -7,8" fill="#7CF4FF" />
        </g>
      )}
      {hero.role === 'Cung thủ' && (
        <g transform="translate(74, 48)">
          <path d="M-4 -24 Q14 0 -4 24" fill="none" stroke="#FDE68A" strokeWidth="3.2" />
          <line x1="-4" y1="-22" x2="-4" y2="22" stroke="#FFFFFF" strokeWidth="1.2" />
        </g>
      )}
      {hero.role === 'Đỡ đòn' && (
        <path
          d="M66 56 L84 56 L84 71 Q75 82 66 71 Z"
          fill="#E5E7EB"
          stroke="#475569"
          strokeWidth="2.5"
        />
      )}
      {hero.role === 'Hỗ trợ' && (
        <g transform="translate(74, 30)">
          <circle cx="0" cy="0" r="8" fill="#FEF3C7" fillOpacity="0.88" />
          <path d="M0 -5 L0 5 M-5 0 L5 0" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {/* Crown accent for 5★ and 6★ */}
      {isLegend && (
        <polygon
          points="38,26 42,16 50,22 58,16 62,26"
          fill={isMythic ? '#FDE047' : '#FBBF24'}
          stroke="#78350F"
          strokeWidth="1"
        />
      )}
    </svg>
  );
}
