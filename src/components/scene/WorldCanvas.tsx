import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { useWorldStore } from '@/store/useWorldStore';
import { getInterpolatedAtmosphere, getWorldById } from '@/worlds/registry';
import { ArchipelagoWorld } from '@/worlds/archipelago/ArchipelagoWorld';
import { IslandMeadowWorld } from '@/worlds/island-meadow/IslandMeadowWorld';
import { CameraRig } from './CameraRig';

export function WorldCanvas() {
  const activeWorldId = useWorldStore((s) => s.activeWorldId);
  const timeHours = useWorldStore((s) => s.timeHours);
  const isRaining = useWorldStore((s) => s.isRaining);

  const isArchipelago = activeWorldId === 'archipelago';
  const effectiveRain = isArchipelago ? false : isRaining;

  const world = useMemo(() => getWorldById(activeWorldId), [activeWorldId]);
  const atmosphere = useMemo(
    () => getInterpolatedAtmosphere(world, timeHours, effectiveRain),
    [world, timeHours, effectiveRain],
  );

  const sunPos: [number, number, number] = isArchipelago
    ? [
        atmosphere.sunPosition[0] * 1.9,
        atmosphere.sunPosition[1] * 1.8,
        atmosphere.sunPosition[2] * 1.9,
      ]
    : atmosphere.sunPosition;

  return (
    <div className="fixed inset-0 h-full w-full touch-none">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [12, 39, 57], fov: 40, near: 0.25, far: 280 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        <color attach="background" args={[atmosphere.skyBottom]} />
        <fog
          attach="fog"
          args={isArchipelago ? [atmosphere.fogColor, 76, 180] : [atmosphere.fogColor, 24, 54]}
        />

        {/* Lightweight 3-light rig shared across all 5 islands (emissive used for lamps/windows) */}
        <ambientLight color={atmosphere.ambientColor} intensity={atmosphere.ambientIntensity} />
        <hemisphereLight args={[atmosphere.hemisphereSky, atmosphere.hemisphereGround, 0.65]} />
        <directionalLight
          position={sunPos}
          color={atmosphere.sunColor}
          intensity={atmosphere.sunIntensity}
          castShadow
          shadow-mapSize-width={isArchipelago ? 2048 : 1024}
          shadow-mapSize-height={isArchipelago ? 2048 : 1024}
          shadow-camera-near={3}
          shadow-camera-far={isArchipelago ? 115 : 48}
          shadow-camera-left={isArchipelago ? -32 : -11}
          shadow-camera-right={isArchipelago ? 32 : 11}
          shadow-camera-top={isArchipelago ? 32 : 11}
          shadow-camera-bottom={isArchipelago ? -32 : -11}
          shadow-bias={-0.0005}
          shadow-normalBias={0.04}
        />

        {activeWorldId === 'archipelago' && <ArchipelagoWorld atmosphere={atmosphere} />}

        {activeWorldId === 'island-meadow' && (
          <IslandMeadowWorld atmosphere={atmosphere} isRaining={effectiveRain} />
        )}

        <CameraRig />
      </Canvas>
    </div>
  );
}
