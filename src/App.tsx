import { useEffect } from 'react';
import { WorldCanvas } from '@/components/scene/WorldCanvas';
import { TopHud } from '@/components/ui/TopHud';
import { TimeDock } from '@/components/ui/TimeDock';
import { WorldSelectorModal } from '@/components/ui/WorldSelectorModal';
import { InviteModal } from '@/components/ui/InviteModal';
import { IslandThemePanel } from '@/components/ui/IslandThemePanel';
import { ToastBanner } from '@/components/ui/ToastBanner';
import { useWorldStore } from '@/store/useWorldStore';
import { ambientAudio } from '@/services/audio/ambientAudio';

export function App() {
  const activeWorldId = useWorldStore((s) => s.activeWorldId);
  const isAudioEnabled = useWorldStore((s) => s.isAudioEnabled);
  const isRaining = useWorldStore((s) => s.isRaining);

  useEffect(() => {
    ambientAudio.setEnabled(isAudioEnabled);
  }, [isAudioEnabled]);

  useEffect(() => {
    ambientAudio.setRaining(activeWorldId === 'island-meadow' && isRaining);
  }, [activeWorldId, isRaining]);

  return (
    <main className="relative h-full w-full overflow-hidden select-none">
      <WorldCanvas />
      <TopHud />
      <IslandThemePanel />
      <ToastBanner />
      <TimeDock />
      <WorldSelectorModal />
      <InviteModal />
    </main>
  );
}

export default App;
