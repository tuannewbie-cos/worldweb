import { useEffect } from 'react';
import { WorldCanvas } from '@/components/scene/WorldCanvas';
import { TopHud } from '@/components/ui/TopHud';
import { TimeDock } from '@/components/ui/TimeDock';
import { WorldSelectorModal } from '@/components/ui/WorldSelectorModal';
import { InviteModal } from '@/components/ui/InviteModal';
import { IslandThemePanel } from '@/components/ui/IslandThemePanel';
import { AudioControlPanel } from '@/components/ui/AudioControlPanel';
import { AirshipControlBar } from '@/components/ui/AirshipControlBar';
import { ToastBanner } from '@/components/ui/ToastBanner';
import { useWorldStore } from '@/store/useWorldStore';
import { useAirshipStore } from '@/features/airship/store/useAirshipStore';
import { ambientAudio } from '@/services/audio/ambientAudio';
import { resolveMusicThemeId, themeMusicEngine } from '@/services/audio/themeMusicEngine';

export function App() {
  const activeWorldId = useWorldStore((s) => s.activeWorldId);
  const activeCameraPreset = useWorldStore((s) => s.activeCameraPreset);
  const islandThemes = useWorldStore((s) => s.islandThemes);
  const isAudioEnabled = useWorldStore((s) => s.isAudioEnabled);
  const isMusicEnabled = useWorldStore((s) => s.isMusicEnabled);
  const audioVolume = useWorldStore((s) => s.audioVolume);
  const isRaining = useWorldStore((s) => s.isRaining);
  const airshipFlight = useAirshipStore((s) => s.flight);

  useEffect(() => {
    ambientAudio.setEnabled(isAudioEnabled);
  }, [isAudioEnabled]);

  useEffect(() => {
    ambientAudio.setRaining(isRaining);
  }, [isRaining]);

  useEffect(() => {
    themeMusicEngine.setEnabled(isMusicEnabled);
  }, [isMusicEnabled]);

  useEffect(() => {
    ambientAudio.setVolume(audioVolume);
    themeMusicEngine.setVolume(audioVolume);
  }, [audioVolume]);

  useEffect(() => {
    const nextTrack = resolveMusicThemeId(
      activeWorldId,
      activeCameraPreset,
      islandThemes,
      airshipFlight,
    );
    themeMusicEngine.setTheme(nextTrack);
  }, [activeWorldId, activeCameraPreset, islandThemes, airshipFlight]);

  return (
    <main className="relative h-full w-full overflow-hidden select-none">
      <WorldCanvas />
      <TopHud />
      <AirshipControlBar />
      <IslandThemePanel />
      <AudioControlPanel />
      <ToastBanner />
      <TimeDock />
      <WorldSelectorModal />
      <InviteModal />
    </main>
  );
}

export default App;
