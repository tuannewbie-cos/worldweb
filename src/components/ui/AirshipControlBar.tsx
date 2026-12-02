import { Camera, ChevronUp, Compass, Navigation, Ship } from 'lucide-react';
import { useWorldStore } from '@/store/useWorldStore';
import { useAirshipStore } from '@/features/airship/store/useAirshipStore';
import {
  AIRSHIP_DOCK_LABELS,
  AIRSHIP_DOCK_ORDER,
  AIRSHIP_TIERS,
  getAirshipTier,
} from '@/features/airship/registry';

export function AirshipControlBar() {
  const activeWorldId = useWorldStore((s) => s.activeWorldId);
  const isUiHidden = useWorldStore((s) => s.isUiHidden);
  const activeCameraPreset = useWorldStore((s) => s.activeCameraPreset);
  const selectCameraPreset = useWorldStore((s) => s.selectCameraPreset);
  const showToast = useWorldStore((s) => s.showToast);

  const selectedTier = useAirshipStore((s) => s.selectedTier);
  const flight = useAirshipStore((s) => s.flight);
  const isPanelExpanded = useAirshipStore((s) => s.isPanelExpanded);
  const selectTier = useAirshipStore((s) => s.selectTier);
  const dispatchToDock = useAirshipStore((s) => s.dispatchToDock);
  const togglePanelExpanded = useAirshipStore((s) => s.togglePanelExpanded);

  if (isUiHidden || activeWorldId !== 'archipelago' || !isPanelExpanded) return null;

  const activeTier = getAirshipTier(selectedTier);
  const isFollowingShip = activeCameraPreset === 'airship';
  const currentDockId = flight.status === 'docked' ? flight.dockId : flight.toDockId;

  const statusText =
    flight.status === 'flying'
      ? `Đang bay → ${AIRSHIP_DOCK_LABELS[flight.toDockId]}`
      : `Đang đậu tại ${AIRSHIP_DOCK_LABELS[flight.dockId]}`;

  return (
    <aside className="pointer-events-none fixed top-36 left-3.5 z-20 w-[calc(100vw-1.75rem)] max-w-[336px] sm:top-36 sm:left-5">
      <div className="paper-card pointer-events-auto rounded-2xl p-3">
        {/* Header: Ship Name + Level + Follow Ship & Collapse */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Ship className="h-3.5 w-3.5 shrink-0 text-[#B87D3B]" />
              <span className="text-xs font-bold whitespace-nowrap text-[#3E3125]">
                {activeTier.name}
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
              title="Theo dõi góc máy cận cảnh Tàu Bay"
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

        {/* 3-Tier Evolution Preview Selector */}
        <div className="mt-2.5 flex flex-col gap-1">
          {AIRSHIP_TIERS.map((tier) => {
            const isSelected = selectedTier === tier.id;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => {
                  selectTier(tier.id);
                  showToast(
                    `${tier.shortLabel} · ${tier.name}`,
                    `Chế độ thử nghiệm · Dự kiến mở khóa ở ${tier.dayTag}.`,
                  );
                }}
                className={`flex cursor-pointer items-center justify-between rounded-xl border px-2.5 py-1.5 text-left text-[11px] font-semibold transition active:scale-[0.98] ${
                  isSelected
                    ? 'border-[#4A3A2B] bg-[#4A3A2B] text-[#F7F3E9] shadow-xs'
                    : 'border-[#DFD5C0] bg-[#FBF7EE]/90 text-[#4E3F31] hover:bg-[#EFE6D4]'
                }`}
              >
                <span>{tier.shortLabel}</span>
                <span
                  className={`text-[10px] font-medium ${
                    isSelected ? 'text-[#E7D7BE]' : 'text-[#847362]'
                  }`}
                >
                  {tier.levelLabel}
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-1.5 text-[10px] text-[#7A6A59]">
          Chế độ thử nghiệm (Dự kiến mở khóa theo ngày)
        </p>

        {/* Quick Inter-Island Flight Dispatch Row */}
        <div className="mt-2 border-t border-[#DFD5C0]/80 pt-2">
          <div className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold text-[#6E5F50]">
            <Navigation className="h-3 w-3 text-[#C87544]" />
            <span>Điều phối bay tới bến:</span>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {AIRSHIP_DOCK_ORDER.map((dockId) => {
              const isCurrent = currentDockId === dockId;
              const shortText = dockId === 'lobby' ? 'Lobby' : AIRSHIP_DOCK_LABELS[dockId];
              return (
                <button
                  key={dockId}
                  type="button"
                  onClick={() => {
                    const launched = dispatchToDock(dockId);
                    if (launched) {
                      showToast(
                        `Xuất phát tới ${AIRSHIP_DOCK_LABELS[dockId]}`,
                        `${activeTier.name} đang bay qua tầng mây mù...`,
                      );
                    } else {
                      selectCameraPreset('airship');
                      showToast(`Tàu đang đậu tại ${AIRSHIP_DOCK_LABELS[dockId]}`);
                    }
                  }}
                  className={`cursor-pointer rounded-lg py-1 text-[10px] font-semibold transition active:scale-95 ${
                    isCurrent
                      ? 'bg-[#6E9375] text-[#FBF8F1] shadow-xs'
                      : 'bg-[#ECE4D4]/90 text-[#4E3F31] hover:bg-[#E1D5BE]'
                  }`}
                >
                  {shortText}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
