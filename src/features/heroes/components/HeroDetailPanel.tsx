import { useEffect, useState } from 'react';
import {
  ArrowUpCircle,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  MapPin,
  SearchCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { PlayerIslandId } from '@/types/game';
import { useWorldStore } from '@/store/useWorldStore';
import { useEconomyStore } from '@/features/shop/useEconomyStore';
import { useHeroStore } from '../store/useHeroStore';
import {
  APPRAISAL_GOLD_COST,
  ELEMENT_META,
  ROLE_META,
  TALENT_RANK_META,
  getPromotionCost,
} from '../talentSystem';
import type { HeroInstance } from '../types';
import { HeroCard } from './HeroCard';
import { YulnetDisruptionPanel } from './YulnetDisruptionPanel';

const ISLAND_OPTIONS: ReadonlyArray<{ id: PlayerIslandId; label: string }> = [
  { id: 'island-1', label: 'Đảo 1' },
  { id: 'island-2', label: 'Đảo 2' },
  { id: 'island-3', label: 'Đảo 3' },
  { id: 'island-4', label: 'Đảo 4' },
];

interface HeroDetailPanelProps {
  hero: HeroInstance;
}

export function HeroDetailPanel({ hero }: HeroDetailPanelProps) {
  const showToast = useWorldStore((s) => s.showToast);
  const selectCameraPreset = useWorldStore((s) => s.selectCameraPreset);
  const setHeroHallModalOpen = useWorldStore((s) => s.setHeroHallModalOpen);

  const isAdminFreeMode = useHeroStore((s) => s.isAdminFreeMode);
  const revealTalent = useHeroStore((s) => s.revealTalent);
  const promoteHero = useHeroStore((s) => s.promoteHero);
  const setHeroPortraitUrl = useHeroStore((s) => s.setHeroPortraitUrl);
  const clearHeroPortraitUrl = useHeroStore((s) => s.clearHeroPortraitUrl);
  const setHeroIslandAssignment = useHeroStore((s) => s.setHeroIslandAssignment);
  const toggleHeroShowOnIsland = useHeroStore((s) => s.toggleHeroShowOnIsland);
  const appraisalStones = useEconomyStore((s) => s.getItemQuantity('talent-appraisal-stone'));

  const [urlDraft, setUrlDraft] = useState(hero.portraitUrl);
  const [revealFlash, setRevealFlash] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setUrlDraft(hero.portraitUrl);
    setNotice(null);
    setRevealFlash(false);
  }, [hero.id, hero.portraitUrl]);

  const roleMeta = ROLE_META[hero.role];
  const elemMeta = ELEMENT_META[hero.element];
  const talentMeta = TALENT_RANK_META[hero.talentRank];
  const isAtMaxCap = hero.currentStar >= hero.maxStarCap;
  const promoCost = getPromotionCost(hero.currentStar);

  const handleReveal = () => {
    const res = revealTalent(hero.id);
    setNotice({ ok: res.ok, text: res.message });
    if (res.ok) {
      setRevealFlash(true);
      showToast('Giám định Thiên phú thành công', res.message);
      window.setTimeout(() => setRevealFlash(false), 900);
    }
  };

  const handlePromote = () => {
    const res = promoteHero(hero.id);
    setNotice({ ok: res.ok, text: res.message });
    if (res.ok) {
      showToast('Thăng Sao Anh Hùng thành công!', res.message);
    }
  };

  const handleApplyPortrait = () => {
    setHeroPortraitUrl(hero.id, urlDraft);
    setNotice({
      ok: true,
      text: urlDraft.trim()
        ? 'Đã áp dụng ảnh chân dung mới và tự động lưu vào SaveManager!'
        : 'Đã chuyển về chân dung minh họa mặc định.',
    });
    showToast('Đã cập nhật ảnh thẻ bài', hero.name);
  };

  return (
    <div className="flex flex-col gap-3.5">
      {/* Top Hero Card Preview + Core Identity */}
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className={`mx-auto w-44 shrink-0 pt-2 sm:mx-0 ${revealFlash ? 'hero-talent-reveal' : ''}`}>
          <HeroCard hero={hero} size="detail" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-[#3E3125] px-2.5 py-0.5 text-[10px] font-bold text-[#F7F3E9]">
              {roleMeta.label}
            </span>
            <span
              style={{
                backgroundColor: elemMeta.bgTint,
                color: '#3E3125',
                borderColor: elemMeta.borderColor,
              }}
              className="rounded-full border px-2.5 py-0.5 text-[10px] font-bold"
            >
              Hệ {elemMeta.label}
            </span>
            <span className="rounded-full bg-[#EFE7D6] px-2 py-0.5 text-[10px] font-semibold text-[#5B4938]">
              Gốc {hero.baseStar}★ → Hiện {hero.currentStar}★
            </span>
          </div>

          <h3 className="mt-1.5 text-lg font-extrabold text-[#3E3125]">{hero.name}</h3>
          <div className="text-xs font-semibold text-[#8A5A2B]">{hero.title}</div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#6E5F50]">{hero.lore}</p>

          {/* Talent Rank Strip */}
          <div className="mt-2.5 rounded-xl border border-[#DFD5C0] bg-[#FAF6EE] px-3 py-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[#6E5F50]">Thiên phú (Trần Sao)</span>
              {hero.talentRevealed ? (
                <span
                  style={{ backgroundColor: talentMeta.badgeBg, color: talentMeta.badgeColor }}
                  className="rounded-lg px-2 py-0.5 font-mono text-[11px] font-extrabold"
                >
                  {talentMeta.tierLabel} · Max {hero.maxStarCap}★
                </span>
              ) : (
                <span className="rounded-lg bg-[#272C36] px-2 py-0.5 font-mono text-[11px] font-bold text-[#CBD5E1]">
                  ? · Chưa giám định
                </span>
              )}
            </div>
          </div>

          {/* 4 Dynamic Stats */}
          <div className="mt-2.5 grid grid-cols-4 gap-1.5">
            {[
              ['HP', hero.stats.hp],
              ['ATK', hero.stats.atk],
              ['DEF', hero.stats.def],
              ['SPD', hero.stats.spd],
            ].map(([label, val]) => (
              <div
                key={String(label)}
                className="rounded-xl border border-[#DFD5C0] bg-[#FAF6EE] px-2 py-1.5 text-center"
              >
                <div className="text-[10px] font-semibold text-[#847362]">{label}</div>
                <div className="text-xs font-extrabold tabular-nums text-[#3E3125]">{val}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Inline Notice */}
      {notice && (
        <div
          className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
            notice.ok
              ? 'border-[#B8D0BC] bg-[#EDF5EE] text-[#2F5235]'
              : 'border-[#E2B5AE] bg-[#FDF1EE] text-[#8E2F24]'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Appraisal & Promotion Action Buttons */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {!hero.talentRevealed ? (
          <button
            type="button"
            onClick={handleReveal}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-[#5B21B6] px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#4C1D95] active:scale-[0.98]"
          >
            <SearchCheck className="h-4 w-4" />
            <span>
              Giám định Thiên phú (
              {isAdminFreeMode
                ? 'Miễn phí Admin'
                : appraisalStones > 0
                  ? `1 Đá · còn ${appraisalStones}`
                  : `${APPRAISAL_GOLD_COST} Vàng`}
              )
            </span>
          </button>
        ) : (
          <div className="flex items-center justify-center gap-1.5 rounded-2xl border border-[#C6D9C9] bg-[#EEF6EF] px-3 py-2 text-xs font-semibold text-[#315D38]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Đã giám định · Bậc {hero.talentRank}</span>
          </div>
        )}

        {isAtMaxCap && hero.talentRevealed ? (
          <button
            type="button"
            disabled
            className="flex cursor-not-allowed items-center justify-center gap-1.5 rounded-2xl border border-[#D4C6AC] bg-[#EAE1CF] px-3 py-2.5 text-xs font-bold text-[#7A6A59]"
          >
            <span>Đã đạt giới hạn Thiên phú (Max {hero.maxStarCap}★)</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={!hero.talentRevealed}
            onClick={handlePromote}
            className={`flex items-center justify-center gap-1.5 rounded-2xl px-3.5 py-2.5 text-xs font-bold transition ${
              hero.talentRevealed
                ? 'cursor-pointer bg-[#4A3A2B] text-[#FFE8A3] shadow-sm hover:bg-[#3A2D21] active:scale-[0.98]'
                : 'cursor-not-allowed bg-[#E2D9C8] text-[#958574]'
            }`}
          >
            <ArrowUpCircle className="h-4 w-4" />
            <span>
              Thăng Sao ({hero.currentStar}★ → {hero.currentStar + 1}★)
              {hero.talentRevealed &&
                (isAdminFreeMode
                  ? ' · Free'
                  : ` · ${promoCost.gold.toLocaleString('vi-VN')}V/${promoCost.gems}T`)}
            </span>
          </button>
        )}
      </div>

      {/* Skills */}
      <div className="rounded-2xl border border-[#DFD5C0] bg-[#FAF6EE] p-3">
        <div className="text-[11px] font-bold tracking-wide uppercase text-[#766655]">
          Kỹ năng nguyên tác
        </div>
        <div className="mt-2 space-y-2">
          {hero.skills.map((skill) => (
            <div key={skill.name} className="rounded-xl border border-[#E7DEC9] bg-[#F5EFE2] p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#3E3125]">{skill.name}</span>
                <span className="rounded-full bg-[#E5D9C2] px-2 py-0.5 text-[10px] font-semibold text-[#5B4938]">
                  {skill.effectTag}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#6E5F50]">{skill.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Yulnet Sid Special World Disruption Panel */}
      {hero.id === 'yulnet' && <YulnetDisruptionPanel />}

      {/* 3D Island Presence Control */}
      <div className="rounded-2xl border border-[#DFD5C0] bg-[#FAF6EE] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#3E3125]">
            <MapPin className="h-3.5 w-3.5 text-[#6E9375]" />
            <span>Hiển thị Model 3D trên Đảo</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleHeroShowOnIsland(hero.id)}
              className={`flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                hero.showOnIsland
                  ? 'bg-[#6E9375] text-white'
                  : 'bg-[#E6DEC9] text-[#5D4D3E] hover:bg-[#DBD0B8]'
              }`}
            >
              {hero.showOnIsland ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
              <span>{hero.showOnIsland ? 'Đang hiện 3D' : 'Đang ẩn 3D'}</span>
            </button>
            {hero.showOnIsland && hero.assignedIslandId && (
              <button
                type="button"
                onClick={() => {
                  selectCameraPreset(hero.assignedIslandId ?? 'island-1');
                  setHeroHallModalOpen(false);
                }}
                className="cursor-pointer rounded-full border border-[#C8B99D] bg-[#F3EBDC] px-2.5 py-1 text-[11px] font-semibold text-[#4A3A2B] hover:bg-[#E7DCC7]"
              >
                Xem trên Đảo
              </button>
            )}
          </div>
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {ISLAND_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setHeroIslandAssignment(hero.id, opt.id, true)}
              className={`cursor-pointer rounded-xl py-1.5 text-[11px] font-semibold transition ${
                hero.assignedIslandId === opt.id && hero.showOnIsland
                  ? 'bg-[#4A3A2B] text-[#F7F3E9]'
                  : 'border border-[#DFD5C0] bg-[#F3EBDC] text-[#5D4D3E] hover:bg-[#E8DEC8]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Wiki Portrait URL Manager */}
      <div className="rounded-2xl border border-[#DFD5C0] bg-[#FAF6EE] p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#3E3125]">
            <ImageIcon className="h-3.5 w-3.5 text-[#568198]" />
            <span>Ảnh Chân Dung (Dán Link Wiki)</span>
          </div>
          {hero.wikiUrl && (
            <a
              href={hero.wikiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4E7A94] underline hover:text-[#2D546B]"
            >
              <span>Mở trang Wiki</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
        <p className="mt-1 text-[11px] text-[#766655]">
          Dán trực tiếp link ảnh từ Fandom Wiki (ví dụ <code>static.wikia.nocookie.net/...</code>) hoặc
          đường dẫn local <code>/heroes/{hero.id}.png</code>.
        </p>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            type="url"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            placeholder={`https://static.wikia.nocookie.net/... hoặc /heroes/${hero.id}.png`}
            aria-label="Link ảnh chân dung nhân vật"
            className="min-w-0 flex-1 rounded-xl border border-[#D4C6AC] bg-white px-3 py-1.5 text-xs text-[#3E3125] outline-none focus:border-[#7C4DFF]"
          />
          <button
            type="button"
            onClick={handleApplyPortrait}
            className="shrink-0 cursor-pointer rounded-xl bg-[#4A3A2B] px-3.5 py-1.5 text-xs font-bold text-[#F7F3E9] transition hover:bg-[#3A2D21]"
          >
            Áp dụng ảnh
          </button>
          <button
            type="button"
            onClick={() => {
              setUrlDraft('');
              clearHeroPortraitUrl(hero.id);
              setNotice({ ok: true, text: 'Đã xóa ảnh tùy chỉnh về chân dung mặc định.' });
            }}
            title="Xóa ảnh về mặc định"
            className="flex shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#D8C5B8] bg-[#EFE7D6] px-2.5 py-1.5 text-xs font-semibold text-[#6E5F50] hover:bg-[#E4DAC5]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Xóa ảnh về mặc định</span>
          </button>
        </div>
      </div>
    </div>
  );
}
