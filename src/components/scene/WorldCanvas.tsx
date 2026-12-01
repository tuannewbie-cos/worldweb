import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { useWorldStore } from '@/store/useWorldStore';
import { getInterpolatedAtmosphere, getWorldById } from '@/worlds/registry';
import { IslandMeadowWorld } from '@/worlds/island-meadow/IslandMeadowWorld';
import { CameraRig } from './CameraRig';

export function WorldCanvas() {
  const activeWorldId = useWorldStore((s) => s.activeWorldId);
  const timeHours = useWorldStore((s) => s.timeHours);
  const isRaining = useWorldStore((s) => s.isRaining);

  const world = useMemo(() => getWorldById(activeWorldId), [activeWorldId]);
  const atmosphere = useMemo(
    () => getInterpolatedAtmosphere(world, timeHours, isRaining),
    [world, timeHours, isRaining],
  );

  return (
    <div className="fixed inset-0 h-full w-full touch-none">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [15.5, 10.4, 16.5], fov: 38, near: 0.2, far: 140 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <color attach="background" args={[atmosphere.skyBottom]} />
        <fog attach="fog" args={[atmosphere.fogColor, 24, 54]} />

        <ambientLight color={atmosphere.ambientColor} intensity={atmosphere.ambientIntensity} />
        <hemisphereLight
          args={[atmosphere.hemisphereSky, atmosphere.hemisphereGround, 0.65]}
        />
        <directionalLight
          position={atmosphere.sunPosition}
          color={atmosphere.sunColor}
          intensity={atmosphere.sunIntensity}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={2}
          shadow-camera-far={48}
          shadow-camera-left={-11}
          shadow-camera-right={11}
          shadow-camera-top={11}
          shadow-camera-bottom={-11}
          shadow-bias={-0.0005}
        />

        {/* World renderer decoupled by activeWorldId for Phase 2 multi-world expansion */}
        {activeWorldId === 'island-meadow' && (
          <IslandMeadowWorld atmosphere={atmosphere} isRaining={isRaining} />
        )}

        <CameraRig />
      </Canvas>
    </div>
  );
}
