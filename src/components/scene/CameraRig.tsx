import { type ComponentRef, useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useWorldStore } from '@/store/useWorldStore';
import { getWorldById } from '@/worlds/registry';

export function CameraRig() {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();

  const activeWorldId = useWorldStore((s) => s.activeWorldId);
  const activeCameraPreset = useWorldStore((s) => s.activeCameraPreset);
  const cameraRequestId = useWorldStore((s) => s.cameraRequestId);
  const isAutoOrbit = useWorldStore((s) => s.isAutoOrbit);
  const isPlayingCycle = useWorldStore((s) => s.isPlayingCycle);
  const advanceTimeHours = useWorldStore((s) => s.advanceTimeHours);

  const targetPosRef = useRef(new THREE.Vector3(15.5, 10.4, 16.5));
  const targetLookRef = useRef(new THREE.Vector3(0, 0.3, 0.4));
  const isTransitioningRef = useRef(false);

  useEffect(() => {
    const world = getWorldById(activeWorldId);
    const preset =
      world.cameraPresets.find((p) => p.id === activeCameraPreset) ?? world.cameraPresets[0];
    if (!preset) return;

    targetPosRef.current.set(...preset.position);
    targetLookRef.current.set(...preset.target);
    isTransitioningRef.current = true;
  }, [activeWorldId, activeCameraPreset, cameraRequestId]);

  useFrame((_, delta) => {
    const clampedDelta = Math.min(delta, 0.1);

    // Advance virtual day-night cycle smoothly when Play is enabled
    if (isPlayingCycle) {
      advanceTimeHours(clampedDelta * 0.52);
    }

    if (isTransitioningRef.current && controlsRef.current) {
      const alpha = 1 - Math.exp(-clampedDelta * 4.2);
      camera.position.lerp(targetPosRef.current, alpha);
      controlsRef.current.target.lerp(targetLookRef.current, alpha);
      controlsRef.current.update();

      const posDist = camera.position.distanceTo(targetPosRef.current);
      const lookDist = controlsRef.current.target.distanceTo(targetLookRef.current);
      if (posDist < 0.05 && lookDist < 0.05) {
        isTransitioningRef.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      enablePan={false}
      minDistance={6.2}
      maxDistance={24.5}
      minPolarAngle={0.24}
      maxPolarAngle={Math.PI * 0.475}
      autoRotate={isAutoOrbit}
      autoRotateSpeed={0.62}
      onStart={() => {
        // Yield immediately to user drag / pinch
        isTransitioningRef.current = false;
      }}
    />
  );
}
