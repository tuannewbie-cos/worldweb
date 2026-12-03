import { useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw, Zap } from 'lucide-react';
import type { PlayerIslandId } from '@/types/game';
import { useWorldStore } from '@/store/useWorldStore';
import { useYulnetDisruptionStore } from '../yulnetDisruption';

const ISLANDS: readonly PlayerIslandId[] = ['island-1', 'island-2', 'island-3', 'island-4'];

/**
 * HUD System Warning Banner displayed whenever Yulnet Sid glitches an Island or disrupts Airships.
 */
export function SystemGlitchBanner() {
  const isUiHidden = useWorldStore((s) => s.isUiHidden);
  const showToast = useWorldStore((s) => s.showToast);
  const islandGlitchedUntil = useYulnetDisruptionStore((s) => s.islandGlitchedUntil);
  const airshipDisruptedUntil = useYulnetDisruptionStore((s) => s.airshipDisruptedUntil);
  const restoreAllSystems = useYulnetDisruptionStore((s) => s.restoreAllSystems);

  const [now, setNow] = useState(() => Date.now());

  const maxUntil = Math.max(
    ...Object.values(islandGlitchedUntil),
    ...Object.values(airshipDisruptedUntil),
  );
  const isActive = maxUntil > now;

  useEffect(() => {
    if (maxUntil <= Date.now()) return;
    setNow(Date.now());
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= maxUntil) window.clearInterval(id);
    }, 250);
    return () => window.clearInterval(id);
  }, [maxUntil]);

  if (isUiHidden || !isActive) return null;

  const glitchedIslands = ISLANDS.filter((id) => islandGlitchedUntil[id] > now);
  const disruptedShips = ISLANDS.filter((id) => airshipDisruptedUntil[id] > now);

  const maxIslandRem = glitchedIslands.reduce(
    (m, id) => Math.max(m, Math.ceil((islandGlitchedUntil[id] - now) / 1000)),
    0,
  );
  const maxShipRem = disruptedShips.reduce(
    (m, id) => Math.max(m, Math.ceil((airshipDisruptedUntil[id] - now) / 1000)),
    0,
  );

  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-30 flex justify-center px-3 sm:top-16">
      <div className="pointer-events-auto flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#22D3EE]/70 bg-[#140C24]/92 px-3.5 py-2 text-xs text-[#F5F3FF] shadow-[0_0_24px_rgba(168,85,247,0.55)] backdrop-blur-md">
        <div className="flex items-center gap-2 font-mono text-[11px] font-bold">
          {glitchedIslands.length > 0 ? (
            <>
              <AlertTriangle className="h-4 w-4 animate-pulse text-[#F43F5E]" />
              <span className="text-[#FDA4AF]">
                [SYSTEM ERROR: ISLAND{' '}
                {glitchedIslands.map((id) => id.replace('island-', '')).join(', ')} GLITCHED BY
                YULNET SID · {maxIslandRem}s]
              </span>
            </>
          ) : (
            <>
              <Zap className="h-4 w-4 animate-pulse text-[#22D3EE]" />
              <span className="text-[#67E8F9]">
                [AIRSHIP DISRUPTION: TÀU{' '}
                {disruptedShips.map((id) => id.replace('island-', '')).join(', ')} NHIỄU LÔI ·{' '}
                {maxShipRem}s]
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            restoreAllSystems();
            showToast('Hệ thống đã khôi phục', 'Đã xóa toàn bộ hiệu ứng Glitch của Yulnet Sid.');
          }}
          className="flex cursor-pointer items-center gap-1 rounded-full border border-[#67E8F9]/60 bg-[#1C3242] px-2.5 py-0.5 text-[10px] font-bold text-[#A5F3FC] transition hover:bg-[#244357]"
        >
          <RefreshCw className="h-3 w-3" />
          <span>Khôi phục ngay</span>
        </button>
      </div>
    </div>
  );
}
