import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import type { InterpolatedAtmosphere } from '@/types/world';
import { usePetStore } from '@/features/pets/usePetStore';
import { PetPlot } from '@/features/pets/PetPlot';
import { IslandBase } from './IslandBase';
import { StreamAndWaterfall } from './StreamAndWaterfall';
import { TeaHouse } from './TeaHouse';
import { FoliageAndProps } from './FoliageAndProps';
import { Atmosphere } from './Atmosphere';

interface IslandMeadowWorldProps {
  atmosphere: InterpolatedAtmosphere;
  isRaining: boolean;
}

export function IslandMeadowWorld({ atmosphere, isRaining }: IslandMeadowWorldProps) {
  const islandGroupRef = useRef<THREE.Group>(null);
  const petSlots = usePetStore((s) => s.slots);

  useFrame((state) => {
    if (!islandGroupRef.current) return;
    const t = state.clock.elapsedTime;
    // Serene floating breath motion
    islandGroupRef.current.position.y = Math.sin(t * 0.55) * 0.16;
    islandGroupRef.current.rotation.z = Math.sin(t * 0.35) * 0.008;
  });

  const meadowPlots = petSlots.filter((slot) => slot.worldId === 'island-meadow');

  return (
    <group>
      <Atmosphere atmosphere={atmosphere} isRaining={isRaining} />

      <group ref={islandGroupRef}>
        <IslandBase />
        <StreamAndWaterfall lampStrength={atmosphere.lampStrength} />
        <TeaHouse lampStrength={atmosphere.lampStrength} />
        <FoliageAndProps />

        {/* 5 pre-placed Pet Plots awaiting Phase 3 Pet Farming */}
        <group>
          {meadowPlots.map((slot) => (
            <PetPlot key={slot.id} slot={slot} />
          ))}
        </group>
      </group>
    </group>
  );
}
