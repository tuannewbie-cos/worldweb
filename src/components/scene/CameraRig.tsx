import { type ComponentRef, useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useWorldStore } from '@/store/useWorldStore';
import { useAirshipStore } from '@/features/airship/store/useAirshipStore';
import { getAirshipTier } from '@/features/airship/registry';
import { airshipLiveRegistry } from '@/features/airship/airshipRuntime';
import { getWorldById } from '@/worlds/registry';

export function CameraRig() {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();

  const activeWorldId = useWorldStore((s) => s.activeWorldId);
  const activeCameraPreset = useWorldStore((s) => s.activeCameraPreset);
  const cameraRequestId = useWorldStore((s) => s.cameraRequestId);
  const isAutoOrbit = useWorldStore((s) => s.isAutoOrbit);
  const isPlayingCycle = useWorldStore((s) => s.isPlayingCycle);
  const isAnyModalOpen = useWorldStore(
    (s) =>
      s.isWorldModalOpen ||
      s.isInviteModalOpen ||
      s.isShopModalOpen ||
      s.isHeroHallModalOpen ||
      s.isSaveModalOpen,
  );
  const advanceTimeHours = useWorldStore((s) => s.advanceTimeHours);

  const selectedShipId = useAirshipStore((s) => s.selectedShipId);
  const selectedShipTier = useAirshipStore((s) => s.ships[s.selectedShipId].tier);

  const world = getWorldById(activeWorldId);
  const isFollowAirship = activeWorldId === 'archipelago' && activeCameraPreset === 'airship';

  const targetPosRef = useRef(new THREE.Vector3(72, 205, 325));
  const targetLookRef = useRef(new THREE.Vector3(0, -8, 12));
  const isTransitioningRef = useRef(false);

  // Previous frame ship position for delta-locked OrbitControls follow camera
  const prevShipPosRef = useRef(new THREE.Vector3());
  const hasPrevShipPosRef = useRef(false);
  const shipDeltaTmp = useRef(new THREE.Vector3());

  useEffect(() => {
    if (isFollowAirship) {
      const live = airshipLiveRegistry[selectedShipId];
      const shipPos = live.position;
      const tier = getAirshipTier(selectedShipTier);
      const heading = live.headingY;
      // Ideal 3/4 bow-hero angle so Ram Skull, turbines, thruster glow & energy core shine
      const angle = heading + 0.62;
      const dist = tier.cameraDistance;

      targetPosRef.current.set(
        shipPos.x + Math.sin(angle) * dist,
        shipPos.y + dist * 0.42,
        shipPos.z + Math.cos(angle) * dist,
      );
      targetLookRef.current.set(shipPos.x, shipPos.y + 0.9, shipPos.z);
      prevShipPosRef.current.copy(shipPos);
      hasPrevShipPosRef.current = true;
      isTransitioningRef.current = true;
      return;
    }

    hasPrevShipPosRef.current = false;
    const activeWorld = getWorldById(activeWorldId);
    const preset =
      activeWorld.cameraPresets.find((p) => p.id === activeCameraPreset) ??
      activeWorld.cameraPresets[0];
    if (!preset) return;

    targetPosRef.current.set(...preset.position);
    targetLookRef.current.set(...preset.target);
    isTransitioningRef.current = true;
  }, [
    activeWorldId,
    activeCameraPreset,
    cameraRequestId,
    isFollowAirship,
    selectedShipId,
    selectedShipTier,
  ]);

  useFrame((_, delta) => {
    const clampedDelta = Math.min(delta, 0.1);

    if (isPlayingCycle) {
      advanceTimeHours(clampedDelta * 0.52);
    }

    // In Follow Airship mode, smoothly carry camera & OrbitControls target along with selected ship
    const live = airshipLiveRegistry[selectedShipId];
    if (isFollowAirship && controlsRef.current && live.initialized) {
      if (hasPrevShipPosRef.current) {
        shipDeltaTmp.current.subVectors(live.position, prevShipPosRef.current);
        camera.position.add(shipDeltaTmp.current);
        controlsRef.current.target.add(shipDeltaTmp.current);
        targetPosRef.current.add(shipDeltaTmp.current);
        targetLookRef.current.add(shipDeltaTmp.current);
      }
      prevShipPosRef.current.copy(live.position);
      hasPrevShipPosRef.current = true;
    }

    if (isTransitioningRef.current && controlsRef.current) {
      const alpha = 1 - Math.exp(-clampedDelta * 4.4);
      camera.position.lerp(targetPosRef.current, alpha);
      controlsRef.current.target.lerp(targetLookRef.current, alpha);
      controlsRef.current.update();

      const posDist = camera.position.distanceTo(targetPosRef.current);
      const lookDist = controlsRef.current.target.distanceTo(targetLookRef.current);
      if (posDist < 0.08 && lookDist < 0.08) {
        isTransitioningRef.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={!isAnyModalOpen}
      enableDamping
      dampingFactor={0.06}
      enablePan={false}
      minDistance={isFollowAirship ? 6.0 : world.cameraLimits.minDistance}
      maxDistance={world.cameraLimits.maxDistance}
      minPolarAngle={0.16}
      maxPolarAngle={isFollowAirship ? Math.PI * 0.58 : Math.PI * 0.48}
      autoRotate={isAutoOrbit && !isAnyModalOpen}
      autoRotateSpeed={0.5}
      onStart={() => {
        isTransitioningRef.current = false;
      }}
    />
  );
}
