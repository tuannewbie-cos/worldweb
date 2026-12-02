import { CloudRain, Music, Volume2, X } from 'lucide-react';
import { useWorldStore } from '@/store/useWorldStore';
import { useAirshipStore } from '@/features/airship/store/useAirshipStore';
import { MUSIC_TRACKS, resolveMusicThemeId } from '@/services/audio/themeMusicEngine';

export function AudioControlPanel() {
  const isOpen = useWorldStore((s) => s.isAudioPanelOpen);
  const activeWorldId = useWorldStore((s) => s.activeWorldId);
  const activeCameraPreset = useWorldStore((s) => s.activeCameraPreset);
  const islandThemes = useWorldStore((s) => s.islandThemes);
  const airshipFlight = useAirshipStore((s) => s.ships[s.selectedShipId].flight);
  const isMusicEnabled = useWorldStore((s) => s.isMusicEnabled);
  const isAudioEnabled = useWorldStore((s) => s.isAudioEnabled);
  const audioVolume = useWorldStore((s) => s.audioVolume);

  const toggleMusic = useWorldStore((s) => s.toggleMusic);
  const toggleAudio = useWorldStore((s) => s.toggleAudio);
  const setAudioVolume = useWorldStore((s) => s.setAudioVolume);
  const setAudioPanelOpen = useWorldStore((s) => s.setAudioPanelOpen);

  if (!isOpen) return null;

  const currentTrackId = resolveMusicThemeId(
    activeWorldId,
    activeCameraPreset,
    islandThemes,
    airshipFlight,
  );
  const trackMeta = MUSIC_TRACKS[currentTrackId];

  return (
    <div className="pointer-events-none fixed top-20 right-3.5 z-30 w-[calc(100vw-1.75rem)] max-w-xs sm:right-5">
      <div className="paper-card pointer-events-auto rounded-3xl p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[10px] font-semibold tracking-wide text-[#766655] uppercase">
              Âm Thanh & Nhạc Theo Đảo
            </div>
            <h2 className="mt-0.5 text-sm font-bold text-[#3E3125]">Không Gian Âm Nhạc</h2>
          </div>
          <button
            type="button"
            onClick={() => setAudioPanelOpen(false)}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C0] bg-[#EFE8D8] text-[#5D4D3E] transition hover:bg-[#E4DAC5]"
            aria-label="Đóng bảng âm thanh"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Currently Spectated Island Theme Track */}
        <div className="mt-3 rounded-2xl border border-[#DFD5C0]/90 bg-[#FBF7EE] p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                  isMusicEnabled
                    ? 'bg-[#6E9375] text-[#FBF8F1]'
                    : 'bg-[#EAE1CF] text-[#6E5F50]'
                }`}
              >
                <Music className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-[#3E3125]">{trackMeta.title}</div>
                <div className="truncate text-[10px] text-[#766655]">
                  {trackMeta.instrumentLabel}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleMusic}
              className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                isMusicEnabled
                  ? 'bg-[#4A3A2B] text-[#F7F3E9]'
                  : 'bg-[#ECE4D4] text-[#4E3F31] hover:bg-[#E2D6BE]'
              }`}
            >
              {isMusicEnabled ? 'Đang phát' : 'Bật nhạc'}
            </button>
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-[#766655]">
            Tự động chuyển mượt (crossfade) khi bạn chuyển góc máy sang đảo khác hoặc đổi theme đảo.
          </p>
        </div>

        {/* Ambient Stream & Rain Layer Toggle */}
        <div className="mt-2.5 flex items-center justify-between rounded-2xl border border-[#DFD5C0]/90 bg-[#FBF7EE] px-3 py-2.5">
          <div className="flex items-center gap-2">
            <CloudRain className="h-4 w-4 text-[#5D879E]" />
            <div>
              <div className="text-xs font-semibold text-[#3E3125]">Suối & Mưa</div>
              <div className="text-[10px] text-[#766655]">Âm thanh môi trường tự nhiên</div>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleAudio}
            className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
              isAudioEnabled
                ? 'bg-[#4A3A2B] text-[#F7F3E9]'
                : 'bg-[#ECE4D4] text-[#4E3F31] hover:bg-[#E2D6BE]'
            }`}
          >
            {isAudioEnabled ? 'Đang bật' : 'Tắt'}
          </button>
        </div>

        {/* Master Volume Slider */}
        <div className="mt-3 flex items-center gap-2.5 px-1">
          <Volume2 className="h-4 w-4 shrink-0 text-[#6E5F50]" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={audioVolume}
            aria-label="Chỉnh âm lượng"
            onChange={(e) => setAudioVolume(Number(e.target.value))}
            className="paper-slider flex-1"
          />
          <span className="w-8 text-right text-[11px] font-semibold tabular-nums text-[#5D4D3E]">
            {Math.round(audioVolume * 100)}%
          </span>
        </div>
      </div>
    </div>
  );
}
