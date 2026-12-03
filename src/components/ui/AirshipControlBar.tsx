import { Camera, ChevronUp, Compass, Gauge, Navigation, Ship, Zap } from 'lucide-react';
import { useWorldStore } from '@/store/useWorldStore';
import { useAirshipStore } from '@/features/airship/store/useAirshipStore';
import {
  isAirshipDisrupted,
  isIslandGlitched,
  useYulnetDisruptionStore,
} from '@/features/heroes/yulnetDisruption';
import {
  AIRSHIP_DOCK_LABELS,
  AIRSHIP_DOCK_SHORT_LABELS,
  AIRSHIP_FLEET_ORDER,
  AIRSHIP_ISLAND_DOCKS,
  AIRSHIP_LOBBY_DOCKS,
  AIRSHIP_TIERS,
  getAirshipTier,
} from '@/features/airship/registry';
import type { AirshipDockId } from '@/features/airship/types';
import type { PlayerIslandId } from '@/types/game';

export function AirshipControlBar() {
  const activeWorldId = useWorldStore((s) => s.activeWorldId);
  const isUiHidden = useWorldStore((s) => s.isUiHidden);
  const activeCameraPreset = useWorldStore((s) => s.activeCameraPreset);
  const selectCameraPreset = useWorldStore((s) => s.selectCameraPreset);
  const showToast = useWorldStore((s) => s.showToast);

  const ships = useAirshipStore((s) => s.ships);
  const selectedShipId = useAirshipStore((s) => s.selectedShipId);
  const flightSpeedMultiplier = useAirshipStore((s) => s.flightSpeedMultiplier);
  const isPanelExpanded = useAirshipStore((s) => s.isPanelExpanded);

  const selectShip = useAirshipStore((s) => s.selectShip);
  const selectShipTier = useAirshipStore((s) => s.selectShipTier);
  const setFlightSpeedMultiplier = useAirshipStore((s) => s.setFlightSpeedMultiplier);
  const dispatchSelectedShipToDock = useAirshipStore((s) => s.dispatchSelectedShipToDock);
  const togglePanelExpanded = useAirshipStore((s) => s.togglePanelExpanded);
  const disruptedUntil = useYulnetDisruptionStore((s) => s.airshipDisruptedUntil[selectedShipId]);
  const islandGlitchedUntil = useYulnetDisruptionStore((s) => s.islandGlitchedUntil);

  if (isUiHidden || activeWorldId !== 'archipelago' || !isPanelExpanded) return null;

  const now = Date.now();
  const activeShipDisrupted = disruptedUntil > now;
  const activeShip = ships[selectedShipId];
  const activeTier = getAirshipTier(activeShip.tier);
  const isFollowingShip = activeCameraPreset === 'airship';
  const currentDockId =
    activeShip.flight.status === 'docked'
      ? activeShip.flight.dockId
      : activeShip.flight.toDockId;

  const handleDispatch = (dockId: AirshipDockId) => {
    if (isAirshipDisrupted(selectedShipId)) {
      showToast(
        `[SYSTEM ERROR] ${activeShip.label} bị Yulnet Sid gây nhiễu!`,
        'Động cơ tàu đang tạm khóa trong 10 giây — hãy chờ hoặc bấm Khôi phục ngay.',
      );
      return;
    }
    if (currentDockId.startsWith('island-') && isIslandGlitched(currentDockId as PlayerIslandId)) {
      showToast(
        `[SYSTEM ERROR] ${AIRSHIP_DOCK_LABELS[currentDockId]} đang bị Glitch!`,
        'Lệnh xuất kích từ đảo này đang tạm đóng băng bởi Yulnet Sid.',
      );
      return;
    }
    if (dockId.startsWith('island-') && isIslandGlitched(dockId as PlayerIslandId)) {
      showToast(
        `[SYSTEM ERROR] ${AIRSHIP_DOCK_LABELS[dockId]} đang bị Glitch!`,
        'Bến tàu đảo đích tạm đóng băng bởi Yulnet Sid.',
      );
      return;
    }
    const launched = dispatchSelectedShipToDock(dockId);
    if (launched) {
      showToast(
        `${activeShip.label} → ${AIRSHIP_DOCK_LABELS[dockId]}`,
        'Tàu đang cất cánh xuyên biển mây...',
      );
    } else {
      selectCameraPreset('airship');
      showToast(`${activeShip.label} đang đậu tại ${AIRSHIP_DOCK_LABELS[dockId]}`);
    }
  };

  const statusText = activeShipDisrupted
    ? 'NHIỄU LÔI (Yulnet Sid) · Tạm khóa'
    : activeShip.flight.status === 'flying'
      ? `Đang bay → ${AIRSHIP_DOCK_LABELS[activeShip.flight.toDockId]}`
      : `Đang đậu tại ${AIRSHIP_DOCK_LABELS[activeShip.flight.dockId]}`;

  return (
    <aside className="pointer-events-none fixed bottom-44 left-3.5 z-20 max-h-[calc(100dvh-20rem)] w-[calc(100vw-1.75rem)] max-w-[348px] sm:top-36 sm:bottom-auto sm:left-5 sm:max-h-[calc(100dvh-19.5rem)]">
      <div className="paper-card pointer-events-auto flex max-h-[calc(100dvh-20rem)] flex-col overflow-y-auto rounded-2xl p-3 sm:max-h-[calc(100dvh-19.5rem)]">
        {/* Header: Active Ship + Follow Camera & Collapse */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Ship className="h-3.5 w-3.5 shrink-0 text-[#B87D3B]" />
              <span className="truncate text-xs font-bold text-[#3E3125]">
                {activeShip.label} · {activeTier.name}
              </span>
              <span className="shrink-0 rounded-full bg-[#4A3A2B] px-1.5 py-0.5 text-[9px] font-bold text-[#F7F3E9]">
                {activeTier.levelLabel}
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-[#6E5F50]">
              <Compass className="h-3 w-3 shrink-0 text-[#6E9375]" />
              <span className="truncate">{statusText}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => selectCameraPreset('airship')}
              title="Theo dõi góc máy cận cảnh Tàu Bay đang chọn"
              className={`flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold transition ${
                isFollowingShip
                  ? 'bg-[#6E9375] text-[#FBF8F1]'
                  : 'bg-[#ECE4D4] text-[#4E3F31] hover:bg-[#E2D6BE]'
              }`}
            >
              <Camera className="h-3 w-3" />
              <span>Xem tàu</span>
            </button>

            <button
              type="button"
              onClick={togglePanelExpanded}
              title="Thu gọn bảng Tàu Bay"
              aria-label="Thu gọn bảng Tàu Bay"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C0] bg-[#EFE8D8] text-[#5D4D3E] transition hover:bg-[#E4DAC5]"
            >
              <ChevronUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* 4-Ship Fleet Selector */}
        <div className="mt-2 grid grid-cols-4 gap-1 rounded-xl bg-[#EAE1CF]/75 p-1">
          {AIRSHIP_FLEET_ORDER.map((shipId) => {
            const unit = ships[shipId];
            const isSel = shipId === selectedShipId;
            const isFlying = unit.flight.status === 'flying';
            return (
              <button
                key={shipId}
                type="button"
                onClick={() => {
                  selectShip(shipId);
                  if (activeCameraPreset === 'airship') {
                    selectCameraPreset('airship');
                  }
                }}
                className={`flex cursor-pointer flex-col items-center rounded-lg px-1 py-1 text-[10px] font-semibold transition ${
                  isSel
                    ? 'bg-[#4A3A2B] text-[#F7F3E9] shadow-xs'
                    : 'text-[#534435] hover:bg-[#F7F3E9]/80'
                }`}
              >
                <span className="flex items-center gap-1">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${isFlying ? 'animate-pulse' : ''}`}
                    style={{ backgroundColor: unit.accentColor }}
                  />
                  <span>Đảo {shipId.replace('island-', '')}</span>
                </span>
                <span
                  className={`text-[9px] font-medium ${
                    isSel ? 'text-[#E7D7BE]' : 'text-[#847362]'
                  }`}
                >
                  {isFlying ? 'Đang bay' : `Mốc ${unit.tier}`}
                </span>
              </button>
            );
          })}
        </div>

        {/* 3-Tier Evolution Selector for Selected Ship */}
        <div className="mt-2 grid grid-cols-3 gap-1">
          {AIRSHIP_TIERS.map((tier) => {
            const isSelected = activeShip.tier === tier.id;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => {
                  selectShipTier(selectedShipId, tier.id);
                  showToast(
                    `${activeShip.label} → Mốc ${tier.id} (${tier.name})`,
                    `Chế độ thử nghiệm · Dự kiến mở khóa ở ${tier.dayTag}.`,
                  );
                }}
                className={`cursor-pointer rounded-xl border px-2 py-1.5 text-center text-[10px] font-semibold transition active:scale-[0.98] ${
                  isSelected
                    ? 'border-[#4A3A2B] bg-[#4A3A2B] text-[#F7F3E9] shadow-xs'
                    : 'border-[#DFD5C0] bg-[#FBF7EE]/90 text-[#4E3F31] hover:bg-[#EFE6D4]'
                }`}
              >
                <div>Mốc {tier.id}</div>
                <div
                  className={`text-[9px] font-medium ${
                    isSelected ? 'text-[#E7D7BE]' : 'text-[#847362]'
                  }`}
                >
                  {tier.levelLabel}
                </div>
              </button>
            );
          })}
        </div>

        {/* Flight Speed Slider (0.25x to 5.0x) */}
        <div className="mt-2.5 rounded-xl border border-[#DFD5C0]/80 bg-[#FBF7EE]/80 px-2.5 py-2">
          <div className="flex items-center justify-between text-[10px] font-semibold text-[#5A4A3B]">
            <span className="flex items-center gap-1">
              <Gauge className="h-3 w-3 text-[#C87544]" />
              <span>Tốc độ bay</span>
            </span>
            <span className="rounded-full bg-[#4A3A2B] px-2 py-0.5 text-[10px] font-bold tabular-nums text-[#F7F3E9]">
              {flightSpeedMultiplier.toFixed(2)}x
            </span>
          </div>
          <input
            type="range"
            min={0.25}
            max={5.0}
            step={0.05}
            value={flightSpeedMultiplier}
            aria-label="Chỉnh tốc độ bay tàu bay"
            onChange={(e) => setFlightSpeedMultiplier(Number(e.target.value))}
            className="paper-slider mt-1.5 w-full"
          />
          <div className="mt-1 flex items-center justify-between text-[9px] font-medium text-[#847362]">
            <span>0.25x (Ngắm cảnh)</span>
            <button
              type="button"
              onClick={() => setFlightSpeedMultiplier(1.0)}
              className="cursor-pointer underline hover:text-[#3E3125]"
            >
              1.0x
            </button>
            <span>5.0x (Tăng tốc)</span>
          </div>
        </div>

        {/* 8-Dock Destination Dispatch Grid (4 Lobby Command Docks + 4 Player Islands) */}
        <div className="mt-2 border-t border-[#DFD5C0]/80 pt-2">
          <div className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold text-[#6E5F50]">
            <Navigation className="h-3 w-3 text-[#C87544]" />
            <span>Điều phối {activeShip.label} tới bến:</span>
          </div>

          <div className="grid grid-cols-4 gap-1">
            {AIRSHIP_LOBBY_DOCKS.map((dockId) => {
              const isCurrent = currentDockId === dockId;
              return (
                <button
                  key={dockId}
                  type="button"
                  onClick={() => handleDispatch(dockId)}
                  className={`cursor-pointer rounded-lg py-1 text-[10px] font-semibold transition active:scale-95 ${
                    isCurrent
                      ? 'bg-[#6E9375] text-[#FBF8F1] shadow-xs'
                      : 'bg-[#ECE4D4]/90 text-[#4E3F31] hover:bg-[#E1D5BE]'
                  }`}
                >
                  {AIRSHIP_DOCK_SHORT_LABELS[dockId]}
                </button>
              );
            })}
          </div>

          <div className="mt-1 grid grid-cols-4 gap-1">
            {AIRSHIP_ISLAND_DOCKS.map((dockId) => {
              const isCurrent = currentDockId === dockId;
              const isGlitched = islandGlitchedUntil[dockId] > now;
              return (
                <button
                  key={dockId}
                  type="button"
                  onClick={() => handleDispatch(dockId)}
                  className={`flex cursor-pointer items-center justify-center gap-0.5 rounded-lg py-1 text-[10px] font-semibold transition active:scale-95 ${
                    isGlitched
                      ? 'bg-[#3B174E] text-[#F5D0FE] ring-1 ring-[#EC4899]'
                      : isCurrent
                        ? 'bg-[#6E9375] text-[#FBF8F1] shadow-xs'
                        : 'bg-[#F3EBDC] text-[#4E3F31] hover:bg-[#E6D9C2]'
                  }`}
                >
                  {isGlitched && <Zap className="h-2.5 w-2.5 text-[#22D3EE]" />}
                  <span>{AIRSHIP_DOCK_SHORT_LABELS[dockId]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
