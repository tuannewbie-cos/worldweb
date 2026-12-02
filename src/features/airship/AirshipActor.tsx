import { useEffect, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useWorldStore } from '@/store/useWorldStore';
import { useAirshipStore } from './store/useAirshipStore';
import { AIRSHIP_DOCK_LABELS, getAirshipTier } from './registry';
import { airshipLiveState, createFlightCurve, getDockAnchor } from './airshipRuntime';
import { AirshipTier1 } from './models/AirshipTier1';
import { AirshipTier2 } from './models/AirshipTier2';
import { AirshipTier3 } from './models/AirshipTier3';

interface AirshipActorProps {
  lampStrength: number;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function shortestAngleDelta(from: number, to: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function AirshipActor({ lampStrength }: AirshipActorProps) {
  const rootRef = useRef<THREE.Group>(null);
  const morphGroupRef = useRef<THREE.Group>(null);
  const morphRingRef = useRef<THREE.Mesh>(null);

  const selectedTier = useAirshipStore((s) => s.selectedTier);
  const tierChangeSeq = useAirshipStore((s) => s.tierChangeSeq);
  const flight = useAirshipStore((s) => s.flight);
  const completeFlight = useAirshipStore((s) => s.completeFlight);
  const showToast = useWorldStore((s) => s.showToast);
  const selectCameraPreset = useWorldStore((s) => s.selectCameraPreset);

  const [propSpeed, setPropSpeed] = useState(2.8);

  const curveRef = useRef<THREE.CatmullRomCurve3 | null>(null);
  const progressRef = useRef(0);
  const headingRef = useRef(Math.PI / 4);
  const pitchRef = useRef(0);
  const rollRef = useRef(0);
  const morphTimerRef = useRef(0);
  const posTmp = useRef(new THREE.Vector3());
  const tangentTmp = useRef(new THREE.Vector3());

  // Initialize dock position immediately on mount
  useEffect(() => {
    if (!rootRef.current) return;
    if (flight.status === 'docked') {
      const anchor = getDockAnchor(flight.dockId, flight.lobbyGateIndex);
      rootRef.current.position.copy(anchor.position);
      headingRef.current = anchor.headingY;
      rootRef.current.rotation.set(0, anchor.headingY, 0);
      airshipLiveState.position.copy(anchor.position);
      airshipLiveState.headingY = anchor.headingY;
      airshipLiveState.isFlying = false;
      airshipLiveState.initialized = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Trigger smooth scale bounce & halo ring whenever user switches Tier 1 / 2 / 3
  useEffect(() => {
    if (tierChangeSeq > 0) {
      morphTimerRef.current = 1.0;
    }
  }, [tierChangeSeq]);

  // Build flight curve whenever a new flight starts
  useEffect(() => {
    if (flight.status === 'flying') {
      curveRef.current = createFlightCurve(
        flight.fromDockId,
        flight.toDockId,
        flight.fromLobbyGateIndex,
        flight.toLobbyGateIndex,
      );
      progressRef.current = 0;
      airshipLiveState.isFlying = true;
      setPropSpeed(9.8);
    } else {
      curveRef.current = null;
      airshipLiveState.isFlying = false;
      setPropSpeed(2.8);
    }
  }, [flight]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;
    const root = rootRef.current;
    if (!root) return;

    const tierConfig = getAirshipTier(selectedTier);

    if (flight.status === 'flying' && curveRef.current) {
      const nextProgress = Math.min(1, progressRef.current + dt * tierConfig.cruiseSpeed);
      progressRef.current = nextProgress;
      const eased = easeInOutCubic(nextProgress);

      curveRef.current.getPointAt(eased, posTmp.current);
      curveRef.current.getTangentAt(Math.min(0.995, eased), tangentTmp.current);

      const desiredHeading = Math.atan2(tangentTmp.current.x, tangentTmp.current.z);
      const yawDelta = shortestAngleDelta(headingRef.current, desiredHeading);
      headingRef.current += yawDelta * Math.min(1, dt * 4.5);

      // Gentle pitch during climb/descent & smooth bank roll while turning
      const horizLen = Math.max(0.001, Math.hypot(tangentTmp.current.x, tangentTmp.current.z));
      const desiredPitch = -Math.atan2(tangentTmp.current.y, horizLen) * 0.55;
      const desiredRoll = THREE.MathUtils.clamp(-yawDelta * 0.9, -0.26, 0.26);

      pitchRef.current = THREE.MathUtils.lerp(pitchRef.current, desiredPitch, Math.min(1, dt * 4));
      rollRef.current = THREE.MathUtils.lerp(rollRef.current, desiredRoll, Math.min(1, dt * 4));

      root.position.copy(posTmp.current);
      root.rotation.set(pitchRef.current, headingRef.current, rollRef.current);

      if (nextProgress >= 1) {
        const destLabel = AIRSHIP_DOCK_LABELS[flight.toDockId];
        completeFlight();
        showToast(`Tàu bay đã cập Bến ${destLabel}`, `${tierConfig.name} sẵn sàng chuyến tiếp theo.`);
      }
    } else if (flight.status === 'docked') {
      const anchor = getDockAnchor(flight.dockId, flight.lobbyGateIndex);
      const hoverY = anchor.position.y + Math.sin(t * 1.15) * 0.32;
      root.position.lerp(
        posTmp.current.set(anchor.position.x, hoverY, anchor.position.z),
        Math.min(1, dt * 4.5),
      );

      const yawDelta = shortestAngleDelta(headingRef.current, anchor.headingY);
      headingRef.current += yawDelta * Math.min(1, dt * 3.5);
      pitchRef.current = THREE.MathUtils.lerp(
        pitchRef.current,
        Math.sin(t * 0.85) * 0.025,
        Math.min(1, dt * 3),
      );
      rollRef.current = THREE.MathUtils.lerp(
        rollRef.current,
        Math.cos(t * 0.72) * 0.03,
        Math.min(1, dt * 3),
      );
      root.rotation.set(pitchRef.current, headingRef.current, rollRef.current);
    }

    // Update live runtime state for Follow Ship Camera
    airshipLiveState.position.copy(root.position);
    airshipLiveState.headingY = headingRef.current;
    airshipLiveState.initialized = true;

    // Tier evolution morph spring & light ring animation
    if (morphTimerRef.current > 0) {
      morphTimerRef.current = Math.max(0, morphTimerRef.current - dt * 1.55);
      const p = 1 - morphTimerRef.current;
      const bounce = 0.72 + Math.sin(p * Math.PI * 0.85) * 0.36 + p * 0.28;
      const clampedScale = Math.min(1.12, bounce);
      if (morphGroupRef.current) {
        morphGroupRef.current.scale.setScalar(morphTimerRef.current === 0 ? 1 : clampedScale);
      }
      if (morphRingRef.current) {
        morphRingRef.current.visible = morphTimerRef.current > 0.02;
        const ringRadius = 1.6 + p * 6.4;
        morphRingRef.current.scale.set(ringRadius, ringRadius, 1);
        const mat = morphRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = morphTimerRef.current * 0.75;
      }
    } else if (morphGroupRef.current && morphGroupRef.current.scale.x !== 1) {
      morphGroupRef.current.scale.setScalar(1);
    }
  });

  const handleShipClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const tier = getAirshipTier(selectedTier);
    selectCameraPreset('airship');
    showToast(`${tier.name} (${tier.levelLabel})`, 'Đang theo dõi tàu bay — kéo chuột để xoay 360°.');
  };

  return (
    <group
      ref={rootRef}
      onClick={handleShipClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      <group ref={morphGroupRef}>
        {selectedTier === 1 && (
          <AirshipTier1 lampStrength={lampStrength} propellerSpeed={propSpeed} />
        )}
        {selectedTier === 2 && (
          <AirshipTier2 lampStrength={lampStrength} propellerSpeed={propSpeed} />
        )}
        {selectedTier === 3 && (
          <AirshipTier3 lampStrength={lampStrength} propellerSpeed={propSpeed} />
        )}
      </group>

      {/* Brief Expanding Cyan-Gold Evolution Halo Ring on Tier Switch */}
      <mesh ref={morphRingRef} visible={false} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2, 0]}>
        <ringGeometry args={[0.82, 1.0, 24]} />
        <meshBasicMaterial color="#7CF4FF" transparent opacity={0} side={2} depthWrite={false} />
      </mesh>
    </group>
  );
}
