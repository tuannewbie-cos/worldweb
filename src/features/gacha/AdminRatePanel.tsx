import { SlidersHorizontal } from 'lucide-react';
import { RARITY_META, RARITY_ORDER } from './heroPool';
import { ADMIN_RATE_PRESETS, normalizeRarityRates, useGachaStore } from './useGachaStore';
import type { AdminRatePresetId } from './types';

const PRESET_ORDER: AdminRatePresetId[] = ['hardcore', 'balanced', 'test6'];

/**
 * Creator / Admin Rate Control Panel rendered right inside the Gacha Modal.
 * Features 6 sliders + number inputs (1★–6★), real-time auto-normalized 100% display,
 * stacked probability bar, and 3 instant test presets including Test 6★ (100% 6★).
 */
export function AdminRatePanel() {
  const weights = useGachaStore((s) => s.weights);
  const activePreset = useGachaStore((s) => s.activePreset);
  const setWeight = useGachaStore((s) => s.setWeight);
  const applyPreset = useGachaStore((s) => s.applyPreset);

  const normalized = normalizeRarityRates(weights);

  return (
    <div className="flex flex-col rounded-2xl border border-[#D4C3A3] bg-[#FBF7EE] p-3.5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <SlidersHorizontal className="h-4 w-4 text-[#9B5CFF]" />
          <div>
            <h3 className="text-xs font-bold text-[#3E3125]">
              Bảng Chỉnh Tỉ Lệ Admin
            </h3>
            <p className="text-[10px] text-[#7A6A59]">
              Tự chuẩn hóa tổng về 100% theo trọng số thực tế
            </p>
          </div>
        </div>
        <span className="rounded-full bg-[#4A3A2B] px-2 py-0.5 text-[9px] font-bold tracking-wide uppercase text-[#FFE28A]">
          Creator Mode
        </span>
      </div>

      {/* 3 Quick Admin Presets */}
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {PRESET_ORDER.map((presetId) => {
          const preset = ADMIN_RATE_PRESETS[presetId];
          const isSelected = activePreset === presetId;
          return (
            <button
              key={presetId}
              type="button"
              onClick={() => applyPreset(presetId)}
              title={preset.subtitle}
              className={`cursor-pointer rounded-xl border px-2.5 py-1 text-[10px] font-semibold transition active:scale-95 ${
                isSelected
                  ? presetId === 'test6'
                    ? 'border-[#E11D48] bg-[#E11D48] text-white shadow-xs'
                    : 'border-[#4A3A2B] bg-[#4A3A2B] text-[#F7F3E9] shadow-xs'
                  : 'border-[#DFD5C0] bg-[#F3EBDC] text-[#4E3F31] hover:bg-[#E8DEC8]'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Visual Stacked 100% Ratio Bar */}
      <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full border border-[#DFD5C0] bg-[#EAE1CF]">
        {RARITY_ORDER.map((star) => {
          const pct = normalized[star];
          if (pct <= 0.01) return null;
          return (
            <div
              key={star}
              style={{
                width: `${pct}%`,
                backgroundColor: RARITY_META[star].color,
              }}
              title={`${star}★: ${pct.toFixed(2)}%`}
              className="h-full transition-all duration-200"
            />
          );
        })}
      </div>

      {/* 6 Star Sliders + Numeric Inputs */}
      <div className="mt-3 flex flex-col gap-2">
        {RARITY_ORDER.map((star) => {
          const meta = RARITY_META[star];
          const rawVal = weights[star];
          const pct = normalized[star];

          return (
            <div
              key={star}
              className="grid grid-cols-[54px_1fr_52px_50px] items-center gap-2 text-[11px]"
            >
              <span
                className="inline-flex items-center justify-center rounded-lg px-1.5 py-0.5 text-[10px] font-bold text-white shadow-2xs"
                style={{ backgroundColor: meta.color }}
              >
                {star}★ {star === 6 ? 'SSR' : ''}
              </span>

              <input
                type="range"
                min={0}
                max={100}
                step={0.5}
                value={rawVal}
                aria-label={`Tỉ lệ ${star} sao`}
                onChange={(e) => setWeight(star, Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-[#4A3A2B]"
              />

              <input
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={rawVal}
                aria-label={`Nhập trọng số ${star} sao`}
                onChange={(e) => setWeight(star, Number(e.target.value))}
                className="w-full rounded-lg border border-[#D8CCB6] bg-white px-1.5 py-0.5 text-right text-[11px] font-semibold tabular-nums text-[#3E3125] focus:border-[#8B5CF6] focus:outline-none"
              />

              <span className="text-right text-[11px] font-bold tabular-nums text-[#5D4D3E]">
                {pct >= 10 ? pct.toFixed(1) : pct.toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-[#E6DCC8] pt-2 text-[10px] font-semibold text-[#6E5F50]">
        <span>Tổng xác suất chuẩn hóa:</span>
        <span className="tabular-nums text-[#2F633B]">100.00%</span>
      </div>
    </div>
  );
}
