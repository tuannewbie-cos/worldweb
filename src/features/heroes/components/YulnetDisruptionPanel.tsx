import { useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw, Ship, Zap } from 'lucide-react';
import type { PlayerIslandId } from '@/types/game';
import { useWorldStore } from '@/store/useWorldStore';
import { useYulnetDisruptionStore } from '../yulnetDisruption';

const ISLAND_TARGETS: ReadonlyArray<{ id: PlayerIslandId; label: string }> = [
  { id: 'island-1', label: 'Đảo 1' },
  { id: 'island-2', label: 'Đảo 2' },
  { id: 'island-3', label: 'Đảo 3' },
  { id: 'island-4', label: 'Đảo 4' },
];

export function YulnetDisruptionPanel() {
  const showToast = useWorldStore((s) => s.showToast);
  const selectCameraPreset = useWorldStore((s) => s.selectCameraPreset);
  const setHeroHallModalOpen = useWorldStore((s) => s.setHeroHallModalOpen);

  const airshipDisruptedUntil = useYulnetDisruptionStore((s) => s.airshipDisruptedUntil);
  const islandGlitchedUntil = useYulnetDisruptionStore((s) => s.islandGlitchedUntil);
  const disruptAirship = useYulnetDisruptionStore((s) => s.disruptAirship);
  const glitchIsland = useYulnetDisruptionStore((s) => s.glitchIsland);
  const restoreAllSystems = useYulnetDisruptionStore((s) => s.restoreAllSystems);

  const [shipTarget, setShipTarget] = useState<PlayerIslandId | 'all'>('all');
  const [islandTarget, setIslandTarget] = useState<PlayerIslandId>('island-1');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 300);
    return () => window.clearInterval(id);
  }, []);

  const hasAnyActive =
    Object.values(airshipDisruptedUntil).some((ts) => ts > now) ||
    Object.values(islandGlitchedUntil).some((ts) => ts > now);

  const handleDisruptShip = () => {
    disruptAirship(shipTarget);
    const label = shipTarget === 'all' ? 'Tất cả 4 Tàu Bay' : `Tàu Đảo ${shipTarget.replace('island-', '')}`;
    showToast(
      `[YULNET SID] Gián đoạn ${label} (10s)`,
      'Tia sét Lôi tím-xanh đã khóa xung động cơ và gây nhiễu lộ trình bay!',
    );
  };

  const handleGlitchIsland = () => {
    glitchIsland(islandTarget);
    const idx = islandTarget.replace('island-', '');
    showToast(
      `[SYSTEM ERROR] Đảo ${idx} bị Glitch bởi Yulnet Sid (15s)`,
      'Hệ thống tường thành & điều phối bến tàu của đảo tạm đóng băng!',
    );
  };

  const handleRestore = () => {
    restoreAllSystems();
    showToast('Đã khôi phục Hệ Thống Quần Đảo', 'Toàn bộ Tàu Bay và 4 Đảo đã hoạt động bình thường.');
  };

  return (
    <div className="rounded-2xl border border-[#7C3AED]/55 bg-gradient-to-br from-[#161026] via-[#1C1430] to-[#121827] p-3.5 text-[#EFE9FF] shadow-md">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Zap className="h-4 w-4 text-[#22D3EE]" />
          <span className="text-xs font-extrabold tracking-wide uppercase text-[#67E8F9]">
            Năng Lực Can Thiệp Hệ Thống · Yulnet Sid
          </span>
        </div>
        {hasAnyActive && (
          <span className="animate-pulse rounded-full bg-[#BE123C] px-2 py-0.5 text-[10px] font-bold text-white">
            GLITCH ACTIVE
          </span>
        )}
      </div>

      {/* Skill 1: Airship Disruption (10s) */}
      <div className="mt-3 rounded-xl border border-[#7C3AED]/35 bg-[#0F0B1A]/75 p-2.5">
        <div className="flex items-center justify-between text-[11px] font-bold text-[#DDD6FE]">
          <span className="flex items-center gap-1.5">
            <Ship className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>1. Gián đoạn Đoàn Tàu (10 giây)</span>
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setShipTarget('all')}
            className={`cursor-pointer rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
              shipTarget === 'all'
                ? 'bg-[#7C3AED] text-white'
                : 'bg-[#231B38] text-[#C4B5FD] hover:bg-[#2F244A]'
            }`}
          >
            Tất cả Tàu Bay
          </button>
          {ISLAND_TARGETS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setShipTarget(t.id)}
              className={`cursor-pointer rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                shipTarget === t.id
                  ? 'bg-[#7C3AED] text-white'
                  : 'bg-[#231B38] text-[#C4B5FD] hover:bg-[#2F244A]'
              }`}
            >
              Tàu {t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleDisruptShip}
          className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#0EA5E9] px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:brightness-110 active:scale-[0.98]"
        >
          <Zap className="h-3.5 w-3.5" />
          <span>Kích hoạt Gián đoạn Đoàn Tàu</span>
        </button>
      </div>

      {/* Skill 2: Island System Glitch (15s) */}
      <div className="mt-2.5 rounded-xl border border-[#EC4899]/35 bg-[#0F0B1A]/75 p-2.5">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#FBCFE8]">
          <AlertTriangle className="h-3.5 w-3.5 text-[#F472B6]" />
          <span>2. Gây Glitch Hệ Thống Đảo (15 giây)</span>
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1">
          {ISLAND_TARGETS.map((t) => {
            const rem = Math.max(0, Math.ceil((islandGlitchedUntil[t.id] - now) / 1000));
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setIslandTarget(t.id)}
                className={`cursor-pointer rounded-lg py-1 text-[10px] font-semibold transition ${
                  islandTarget === t.id
                    ? 'bg-[#DB2777] text-white'
                    : 'bg-[#231B38] text-[#F5D0FE] hover:bg-[#322248]'
                }`}
              >
                {t.label}
                {rem > 0 ? ` (${rem}s)` : ''}
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex gap-1.5">
          <button
            type="button"
            onClick={handleGlitchIsland}
            className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:brightness-110 active:scale-[0.98]"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Gây Glitch Đảo</span>
          </button>
          <button
            type="button"
            onClick={() => {
              handleGlitchIsland();
              selectCameraPreset(islandTarget);
              setHeroHallModalOpen(false);
            }}
            className="cursor-pointer rounded-xl border border-[#22D3EE]/45 bg-[#122638] px-2.5 py-1.5 text-[11px] font-semibold text-[#67E8F9] transition hover:bg-[#18344D]"
          >
            Glitch & Xem 3D
          </button>
        </div>
      </div>

      {/* Instant Restore Button */}
      <button
        type="button"
        onClick={handleRestore}
        className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#67E8F9]/40 bg-[#132933] px-3 py-1.5 text-xs font-semibold text-[#A5F3FC] transition hover:bg-[#1B3A47]"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        <span>Khôi phục Hệ thống ngay</span>
      </button>
    </div>
  );
}
