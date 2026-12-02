import { Camera, Pause, Play, Sparkles } from 'lucide-react';
import { useWorldStore } from '@/store/useWorldStore';
import {
  TIME_PERIODS,
  formatVirtualClock,
  getTimePeriodFromHour,
  getWorldById,
} from '@/worlds/registry';

export function TimeDock() {
  const activeWorldId = useWorldStore((s) => s.activeWorldId);
  const timeHours = useWorldStore((s) => s.timeHours);
  const isPlayingCycle = useWorldStore((s) => s.isPlayingCycle);
  const isUiHidden = useWorldStore((s) => s.isUiHidden);
  const activeCameraPreset = useWorldStore((s) => s.activeCameraPreset);

  const selectTimePeriod = useWorldStore((s) => s.selectTimePeriod);
  const setTimeHours = useWorldStore((s) => s.setTimeHours);
  const togglePlayingCycle = useWorldStore((s) => s.togglePlayingCycle);
  const selectCameraPreset = useWorldStore((s) => s.selectCameraPreset);

  if (isUiHidden) return null;

  const currentPeriod = getTimePeriodFromHour(timeHours);
  const world = getWorldById(activeWorldId);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex justify-center px-3 sm:bottom-5">
      <div className="paper-card pointer-events-auto w-full max-w-4xl rounded-3xl px-4 py-3 sm:px-5 sm:py-3.5">
        {/* Row 1: 4 Time Period Buttons */}
        <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-[#EAE1CF]/75 p-1">
          {TIME_PERIODS.map((period) => {
            const isSelected = currentPeriod === period.id;
            return (
              <button
                key={period.id}
                type="button"
                onClick={() => selectTimePeriod(period.id)}
                className={`cursor-pointer rounded-xl py-1.5 text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-[#4A3A2B] text-[#F7F3E9] shadow-sm'
                    : 'text-[#5D4D3E] hover:bg-[#F7F3E9]/70 hover:text-[#3E3125]'
                }`}
              >
                {period.label}
              </button>
            );
          })}
        </div>

        {/* Row 2: Play/Pause Day-Night Cycle + Manual Time Slider */}
        <div className="mt-2.5 flex items-center gap-3">
          <button
            type="button"
            onClick={togglePlayingCycle}
            title={isPlayingCycle ? 'Tạm dừng chu kỳ ngày-đêm' : 'Chạy chu kỳ ngày-đêm'}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#D8CCB6] bg-[#EFE8D8] text-[#3E3125] transition hover:bg-[#E7DEC9] active:scale-95"
          >
            {isPlayingCycle ? (
              <Pause className="h-3.5 w-3.5 fill-current" />
            ) : (
              <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
            )}
          </button>

          <input
            type="range"
            min={0}
            max={23.95}
            step={0.05}
            value={timeHours}
            aria-label="Chỉnh giờ trong ngày"
            onChange={(e) => setTimeHours(Number(e.target.value))}
            className="paper-slider flex-1"
          />

          <span className="w-11 shrink-0 text-right text-xs font-semibold tabular-nums text-[#5D4D3E]">
            {formatVirtualClock(timeHours)}
          </span>
        </div>

        {/* Row 3: Interaction Hint (Left) + Camera Presets (Right) */}
        <div className="mt-2.5 flex flex-col gap-2 border-t border-[#DFD5C0]/80 pt-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1.5 text-[11px] text-[#766655]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D98B5F]" />
            <span>{world.interactionHint}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1 sm:shrink-0 sm:flex-nowrap">
            <Camera className="mr-0.5 hidden h-3.5 w-3.5 text-[#8A7A68] sm:inline-block" />
            {world.cameraPresets.map((preset) => {
              const isSelected = activeCameraPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectCameraPreset(preset.id)}
                  className={`cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                    isSelected
                      ? 'bg-[#6E9375] text-[#FBF8F1] shadow-xs'
                      : 'bg-[#ECE4D4]/85 text-[#534435] hover:bg-[#E3D8C2]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
