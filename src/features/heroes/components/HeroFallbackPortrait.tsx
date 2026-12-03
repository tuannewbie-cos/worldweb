import type { HeroInstance } from '../types';
import { ELEMENT_META } from '../talentSystem';

interface HeroFallbackPortraitProps {
  hero: HeroInstance;
}

/**
 * Stylized low-poly / cel-shaded vector fallback portrait shown when `portraitUrl`
 * is empty or fails to load — zero broken image icons.
 */
export function HeroFallbackPortrait({ hero }: HeroFallbackPortraitProps) {
  const { palette, element, role } = hero;
  const elem = ELEMENT_META[element];
  const gradId = `hero-bg-${hero.id}`;

  return (
    <svg
      viewBox="0 0 200 280"
      className="h-full w-full select-none"
      role="img"
      aria-label={`Chân dung minh họa ${hero.name}`}
    >
      <defs>
        <radialGradient id={gradId} cx="50%" cy="38%" r="60%">
          <stop offset="0%" stopColor={elem.color} stopOpacity="0.28" />
          <stop offset="55%" stopColor={palette.secondary} stopOpacity="0.14" />
          <stop offset="100%" stopColor="#090A0F" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft element glow behind character */}
      <rect width="200" height="280" fill={`url(#${gradId})`} />

      {/* Elemental aura accents */}
      {element === 'fire' && (
        <g opacity="0.72">
          <path d="M36 168 Q26 140 44 126 Q42 146 52 158 Z" fill="#F97316" />
          <path d="M164 160 Q176 132 158 116 Q160 138 148 152 Z" fill="#FB923C" />
          <circle cx="48" cy="108" r="3" fill="#FDE047" />
          <circle cx="154" cy="96" r="2.5" fill="#FDBA74" />
        </g>
      )}
      {element === 'lightning' && (
        <g stroke={elem.color} strokeWidth="2.2" fill="none" opacity="0.8">
          <polyline points="28,72 44,96 34,110 52,140" />
          <polyline points="172,66 154,94 166,108 148,136" stroke="#A855F7" />
          {hero.id === 'yulnet' && (
            <g stroke="none">
              <rect x="26" y="138" width="12" height="5" fill="#22D3EE" opacity="0.75" />
              <rect x="158" y="122" width="14" height="5" fill="#A855F7" opacity="0.75" />
              <rect x="144" y="64" width="8" height="8" fill="#38BDF8" opacity="0.65" />
            </g>
          )}
        </g>
      )}

      {/* Back Hair / Cloak Silhouette */}
      <path
        d="M52 250 L62 154 Q100 134 138 154 L148 250 Z"
        fill={palette.primary}
        stroke={palette.accent}
        strokeWidth="1.5"
        strokeOpacity="0.65"
      />
      <path d="M68 156 L100 198 L132 156 L124 250 L76 250 Z" fill={palette.secondary} opacity="0.86" />

      {/* Shoulder Mantle & Collar */}
      <path d="M56 168 Q100 144 144 168 L138 186 Q100 166 62 186 Z" fill={palette.primary} />
      <path d="M78 156 L100 178 L122 156" fill="none" stroke={palette.accent} strokeWidth="2.6" />

      {/* Neck & Head */}
      <rect x="92" y="132" width="16" height="22" rx="6" fill={palette.skin} />
      {/* Back Hair Volume */}
      <path d="M66 96 Q62 134 74 150 L126 150 Q138 134 134 96 Q128 60 100 58 Q72 60 66 96 Z" fill={palette.hair} />
      {/* Face */}
      <path d="M76 96 Q76 132 100 138 Q124 132 124 96 Q122 72 100 72 Q78 72 76 96 Z" fill={palette.skin} />
      {/* Bangs */}
      <path d="M74 96 Q84 74 100 78 Q116 74 126 96 Q124 68 100 62 Q76 68 74 96 Z" fill={palette.hair} />
      <path d="M84 82 L90 102 L96 86 L104 102 L114 84" fill={palette.hair} />
      {/* Eyes */}
      <ellipse cx="90" cy="108" rx="4.2" ry="3.2" fill="#111827" />
      <ellipse cx="110" cy="108" rx="4.2" ry="3.2" fill="#111827" />
      <circle cx="91.2" cy="107" r="1.4" fill={elem.color} />
      <circle cx="111.2" cy="107" r="1.4" fill={elem.color} />

      {/* Role Signature Weapon Silhouette */}
      {(role === 'mage' || role === 'support') && (
        <g>
          <line x1="150" y1="68" x2="144" y2="245" stroke={palette.accent} strokeWidth="4" strokeLinecap="round" />
          <polygon points="150,48 160,64 150,78 140,64" fill={elem.color} stroke="#FFF" strokeWidth="1.2" />
        </g>
      )}
      {(role === 'swordsman' || role === 'assassin') && (
        <g>
          <polygon points="152,66 158,186 147,186" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
          <rect x="141" y="184" width="22" height="5" rx="2" fill={palette.accent} />
          <rect x="150" y="189" width="5" height="22" fill="#475569" />
        </g>
      )}
      {role === 'lancer' && (
        <g>
          <line x1="154" y1="54" x2="146" y2="250" stroke="#92400E" strokeWidth="3.8" />
          <polygon points="155,34 162,62 148,62" fill="#E2E8F0" />
        </g>
      )}
      {role === 'archer' && (
        <g>
          <path d="M148 76 Q178 134 148 194" fill="none" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
          <line x1="148" y1="78" x2="148" y2="192" stroke="#E2E8F0" strokeWidth="1.2" />
        </g>
      )}
      {role === 'tank' && (
        <path
          d="M132 142 L168 142 L164 196 L150 214 L136 196 Z"
          fill="#64748B"
          stroke={palette.accent}
          strokeWidth="2.5"
        />
      )}
      {role === 'blacksmith' && (
        <g>
          <line x1="150" y1="92" x2="148" y2="236" stroke="#78350F" strokeWidth="5" />
          <rect x="132" y="78" width="36" height="22" rx="3" fill="#64748B" stroke={palette.accent} strokeWidth="1.8" />
        </g>
      )}
      {role === 'anomaly' && (
        <g>
          <polygon points="152,58 164,86 150,86 160,118 138,84 150,84" fill="#22D3EE" opacity="0.92" />
          <circle cx="150" cy="88" r="22" fill="none" stroke="#A855F7" strokeWidth="1.6" strokeDasharray="5 4" />
        </g>
      )}
    </svg>
  );
}
