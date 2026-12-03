import {
  CloudRain,
  Compass,
  Eye,
  EyeOff,
  Globe2,
  Music,
  Palette,
  Save,
  Ship,
  ShoppingBag,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { useWorldStore } from '@/store/useWorldStore';
import { useAirshipStore } from '@/features/airship/store/useAirshipStore';
import { useHeroStore } from '@/features/heroes/store/useHeroStore';
import {
  formatVirtualClock,
  getTimePeriodFromHour,
  getTimePeriodMeta,
  getWorldById,
} from '@/worlds/registry';
import { MUSIC_TRACKS, resolveMusicThemeId } from '@/services/audio/themeMusicEngine';
import { multiplayerService } from '@/services/multiplayer/mockProvider';

export function TopHud() {
  const activeWorldId = useWorldStore((s) => s.activeWorldId);
  const activeCameraPreset = useWorldStore((s) => s.activeCameraPreset);
  const islandThemes = useWorldStore((s) => s.islandThemes);
  const timeHours = useWorldStore((s) => s.timeHours);
  const isRaining = useWorldStore((s) => s.isRaining);
  const isAudioEnabled = useWorldStore((s) => s.isAudioEnabled);
  const isMusicEnabled = useWorldStore((s) => s.isMusicEnabled);
  const isAutoOrbit = useWorldStore((s) => s.isAutoOrbit);
  const isUiHidden = useWorldStore((s) => s.isUiHidden);
  const isThemePanelOpen = useWorldStore((s) => s.isThemePanelOpen);
  const isAudioPanelOpen = useWorldStore((s) => s.isAudioPanelOpen);
  const isShopModalOpen = useWorldStore((s) => s.isShopModalOpen);
  const isHeroHallModalOpen = useWorldStore((s) => s.isHeroHallModalOpen);
  const isSaveModalOpen = useWorldStore((s) => s.isSaveModalOpen);
  const selectedHeroId = useHeroStore((s) => s.selectedHeroId);
  const selectHero = useHeroStore((s) => s.selectHero);

  const toggleRain = useWorldStore((s) => s.toggleRain);
  const toggleAutoOrbit = useWorldStore((s) => s.toggleAutoOrbit);
  const toggleUiHidden = useWorldStore((s) => s.toggleUiHidden);
  const setWorldModalOpen = useWorldStore((s) => s.setWorldModalOpen);
  const setInviteModalOpen = useWorldStore((s) => s.setInviteModalOpen);
  const setThemePanelOpen = useWorldStore((s) => s.setThemePanelOpen);
  const setAudioPanelOpen = useWorldStore((s) => s.setAudioPanelOpen);
  const setShopModalOpen = useWorldStore((s) => s.setShopModalOpen);
  const setHeroHallModalOpen = useWorldStore((s) => s.setHeroHallModalOpen);
  const setSaveModalOpen = useWorldStore((s) => s.setSaveModalOpen);
  const isAirshipPanelOpen = useAirshipStore((s) => s.isPanelExpanded);
  const toggleAirshipPanel = useAirshipStore((s) => s.togglePanelExpanded);
  const airshipFlight = useAirshipStore((s) => s.ships[s.selectedShipId].flight);

  const isArchipelago = activeWorldId === 'archipelago';
  const world = getWorldById(activeWorldId);
  const periodId = getTimePeriodFromHour(timeHours);
  const periodMeta = getTimePeriodMeta(timeHours);
  const clockText = formatVirtualClock(timeHours);
  const room = multiplayerService.getRoomState();
  const trackMeta =
    MUSIC_TRACKS[
      resolveMusicThemeId(activeWorldId, activeCameraPreset, islandThemes, airshipFlight)
    ];
  const anyAudioOn = isMusicEnabled || isAudioEnabled;

  if (isUiHidden) {
    return (
      <div className="pointer-events-none fixed top-4 right-4 z-30">
        <button
          type="button"
          onClick={toggleUiHidden}
          className="paper-pill pointer-events-auto flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-[#3E3125] transition hover:bg-[#F7F3E9]"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Hiện UI</span>
        </button>
      </div>
    );
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-3 p-3.5 sm:flex-row sm:items-start sm:justify-between sm:p-5">
      {/* Top-Left: Virtual Clock + World Name + Mood Sentence + Now Playing Badge */}
      <div className="paper-card pointer-events-auto max-w-xs rounded-2xl px-4 py-3 sm:max-w-sm">
        <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wide text-[#766655]">
          <span className="inline-block h-2 w-2 rounded-full bg-[#D98B5F]" />
          <span className="tabular-nums text-[#3E3125]">{clockText}</span>
          <span>·</span>
          <span>{periodMeta.badgeText}</span>
          {isRaining && (
            <>
              <span>·</span>
              <span className="text-[#568198]">Trời mưa</span>
            </>
          )}
        </div>

        <h1 className="mt-1 text-base font-bold tracking-tight text-[#3E3125] sm:text-lg">
          {world.name}
        </h1>
        <p className="mt-0.5 text-xs leading-relaxed text-[#6E5F50]">
          {world.moodByPeriod[periodId]}
        </p>

        {isMusicEnabled && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#EFE7D6] px-2.5 py-0.5 text-[10px] font-semibold text-[#5B4938]">
            <Music className="h-3 w-3 text-[#6E9375]" />
            <span>{trackMeta.title}</span>
            <span className="text-[#8A7967]">· {trackMeta.instrumentLabel}</span>
          </div>
        )}
      </div>

      {/* Top-Right: Compact Pill Actions (Rain restored, NO snow button) */}
      <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:justify-end sm:gap-2">
        {isArchipelago && (
          <PillButton
            icon={<ShoppingBag className="h-3.5 w-3.5" />}
            label="Cửa hàng"
            active={isShopModalOpen}
            onClick={() => setShopModalOpen(!isShopModalOpen)}
          />
        )}
        {isArchipelago && (
          <PillButton
            icon={<Sparkles className="h-3.5 w-3.5" />}
            label="Anh Hùng"
            active={isHeroHallModalOpen}
            onClick={() => setHeroHallModalOpen(!isHeroHallModalOpen)}
          />
        )}
        {isArchipelago && selectedHeroId === 'yulnet' && (
          <PillButton
            icon={<Zap className="h-3.5 w-3.5 text-[#38BDF8]" />}
            label="Yulnet Glitch"
            active={isHeroHallModalOpen && selectedHeroId === 'yulnet'}
            onClick={() => {
              selectHero('yulnet');
              setHeroHallModalOpen(true);
            }}
          />
        )}
        {isArchipelago && (
          <PillButton
            icon={<Ship className="h-3.5 w-3.5" />}
            label="Tàu Bay"
            active={isAirshipPanelOpen}
            onClick={toggleAirshipPanel}
          />
        )}
        {isArchipelago && (
          <PillButton
            icon={<Palette className="h-3.5 w-3.5" />}
            label="Đổi Theme Đảo"
            active={isThemePanelOpen}
            onClick={() => setThemePanelOpen(!isThemePanelOpen)}
          />
        )}
        <PillButton
          icon={<Globe2 className="h-3.5 w-3.5" />}
          label="Thế giới"
          onClick={() => setWorldModalOpen(true)}
        />
        <PillButton
          icon={<Users className="h-3.5 w-3.5" />}
          label={`Mời bạn (${room.players.length}/${room.maxPlayers})`}
          onClick={() => setInviteModalOpen(true)}
        />
        <PillButton
          icon={<CloudRain className="h-3.5 w-3.5" />}
          label="Trời mưa"
          active={isRaining}
          onClick={toggleRain}
        />
        <PillButton
          icon={
            anyAudioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />
          }
          label={isMusicEnabled ? `Nhạc · ${trackMeta.title}` : 'Nhạc & Âm thanh'}
          active={isAudioPanelOpen || anyAudioOn}
          onClick={() => setAudioPanelOpen(!isAudioPanelOpen)}
        />
        <PillButton
          icon={<Compass className="h-3.5 w-3.5" />}
          label="Dạo quanh"
          active={isAutoOrbit}
          onClick={toggleAutoOrbit}
        />
        <PillButton
          icon={<Save className="h-3.5 w-3.5" />}
          label="Lưu Game"
          active={isSaveModalOpen}
          onClick={() => setSaveModalOpen(!isSaveModalOpen)}
        />
        <PillButton
          icon={<EyeOff className="h-3.5 w-3.5" />}
          label="Giấu UI"
          onClick={toggleUiHidden}
        />
      </div>
    </header>
  );
}

interface PillButtonProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}

function PillButton({ icon, label, active = false, onClick }: PillButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`paper-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all active:scale-95 ${
        active
          ? '!border-[#5B4635] !bg-[#4A3A2B] !text-[#F7F3E9] shadow-md'
          : 'text-[#3E3125] hover:bg-[#FAF6EE]'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
