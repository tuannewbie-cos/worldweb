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

  const world = useMemo(() => getWorldById(activeWorldId), [activeWorldId]);
  const atmosphere = useMemo(
    () => getInterpolatedAtmosphere(world, timeHours, isRaining),
    [world, timeHours, isRaining],
  );

  const sunPos: [number, number, number] = isArchipelago
    ? [
        atmosphere.sunPosition[0] * 10.5,
        atmosphere.sunPosition[1] * 9.8,
        atmosphere.sunPosition[2] * 10.5,
      ]
    : atmosphere.sunPosition;

  const fogArgs: [string, number, number] = isArchipelago
    ? [atmosphere.fogColor, isRaining ? 290 : 410, isRaining ? 860 : 1220]
    : [atmosphere.fogColor, 24, 54];

  return (
    <div className="fixed inset-0 h-full w-full touch-none">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [72, 205, 325], fov: 40, near: 0.8, far: 3800 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        <color attach="background" args={[atmosphere.skyBottom]} />
        <fog attach="fog" args={fogArgs} />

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
          shadow-camera-near={isArchipelago ? 18 : 2}
          shadow-camera-far={isArchipelago ? 640 : 48}
          shadow-camera-left={isArchipelago ? -180 : -11}
          shadow-camera-right={isArchipelago ? 180 : 11}
          shadow-camera-top={isArchipelago ? 180 : 11}
          shadow-camera-bottom={isArchipelago ? -180 : -11}
          shadow-bias={-0.0004}
          shadow-normalBias={0.12}
        />

        {activeWorldId === 'archipelago' && (
          <ArchipelagoWorld atmosphere={atmosphere} isRaining={isRaining} />
        )}

        {activeWorldId === 'island-meadow' && (
          <IslandMeadowWorld atmosphere={atmosphere} isRaining={isRaining} />
        )}

        <CameraRig />
      </Canvas>
    </div>
  );
}
