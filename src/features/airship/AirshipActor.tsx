import { useEffect, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useWorldStore } from '@/store/useWorldStore';
import { computeParkingSlot, useAirshipStore } from './store/useAirshipStore';
import { AIRSHIP_DOCK_LABELS, AIRSHIP_FLEET_ORDER, getAirshipTier } from './registry';
import { airshipLiveRegistry, createFlightCurve, getDockAnchor } from './airshipRuntime';
import { AirshipTier1 } from './models/AirshipTier1';
import { AirshipTier2 } from './models/AirshipTier2';
import { AirshipTier3 } from './models/AirshipTier3';
import { AirshipVfx } from './AirshipVfx';
import { AirshipGlitchVfx } from './AirshipGlitchVfx';
import { isAirshipDisrupted, useYulnetDisruptionStore } from '@/features/heroes/yulnetDisruption';
import type { AirshipId } from './types';

interface AirshipActorProps {
  shipId: AirshipId;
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

export function AirshipActor({ shipId, lampStrength }: AirshipActorProps) {
  const rootRef = useRef<THREE.Group>(null);
  const morphGroupRef = useRef<THREE.Group>(null);
  const morphRingRef = useRef<THREE.Mesh>(null);

  const unit = useAirshipStore((s) => s.ships[shipId]);
  const allShips = useAirshipStore((s) => s.ships);
  const selectedShipId = useAirshipStore((s) => s.selectedShipId);
  const flightSpeedMultiplier = useAirshipStore((s) => s.flightSpeedMultiplier);
  const selectShip = useAirshipStore((s) => s.selectShip);
  const completeShipFlight = useAirshipStore((s) => s.completeShipFlight);

  const showToast = useWorldStore((s) => s.showToast);
  const selectCameraPreset = useWorldStore((s) => s.selectCameraPreset);
  const disruptedUntil = useYulnetDisruptionStore((s) => s.airshipDisruptedUntil[shipId]);

  const [propSpeed, setPropSpeed] = useState(2.8);
  const [thrustIntensity, setThrustIntensity] = useState(0.2);
  const [glitchActive, setGlitchActive] = useState(false);

  useEffect(() => {
    const rem = disruptedUntil - Date.now();
    if (rem <= 0) {
      setGlitchActive(false);
      return;
    }
    setGlitchActive(true);
    const timer = window.setTimeout(() => setGlitchActive(false), rem + 40);
    return () => window.clearTimeout(timer);
  }, [disruptedUntil]);

  const curveRef = useRef<THREE.CatmullRomCurve3 | null>(null);
  const progressRef = useRef(0);
  const headingRef = useRef(0);
  const pitchRef = useRef(0);
  const rollRef = useRef(0);
  const morphTimerRef = useRef(0);
  const posTmp = useRef(new THREE.Vector3());
  const tangentTmp = useRef(new THREE.Vector3());

  const laneIndex = Math.max(0, AIRSHIP_FLEET_ORDER.indexOf(shipId));
  const isSelected = selectedShipId === shipId;
  const isFlying = unit.flight.status === 'flying';

  // Initialize ship moored cleanly at its home island dock on mount
  useEffect(() => {
    if (!rootRef.current) return;
    const dockId = unit.flight.status === 'docked' ? unit.flight.dockId : unit.flight.fromDockId;
    const slotIdx = computeParkingSlot(useAirshipStore.getState().ships, shipId, dockId);
    const anchor = getDockAnchor(dockId, slotIdx);
    rootRef.current.position.copy(anchor.position);
    headingRef.current = anchor.headingY;
    rootRef.current.rotation.set(0, anchor.headingY, 0);

    const live = airshipLiveRegistry[shipId];
    live.position.copy(anchor.position);
    live.headingY = anchor.headingY;
    live.isFlying = false;
    live.initialized = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Trigger evolution scale bounce & halo ring when tier changes
  useEffect(() => {
    if (unit.tierChangeSeq > 0) {
      morphTimerRef.current = 1.0;
    }
  }, [unit.tierChangeSeq]);

  // Build collision-free flight spline whenever this ship starts a new flight
  useEffect(() => {
    const live = airshipLiveRegistry[shipId];
    if (unit.flight.status === 'flying') {
      const shipsSnapshot = useAirshipStore.getState().ships;
      const toSlot = computeParkingSlot(shipsSnapshot, shipId, unit.flight.toDockId);
      const fromSlot = 0;
      curveRef.current = createFlightCurve(
        unit.flight.fromDockId,
        unit.flight.toDockId,
        fromSlot,
        toSlot,
        laneIndex,
      );
      progressRef.current = 0;
      live.isFlying = true;
    } else {
      curveRef.current = null;
      live.isFlying = false;
    }
  }, [unit.flight, shipId, laneIndex]);

  // Sync propeller & thruster intensity with flying state & speed slider
  useEffect(() => {
    if (isFlying) {
      setPropSpeed(8.5 * Math.max(0.55, Math.sqrt(flightSpeedMultiplier)));
      setThrustIntensity(Math.min(1.6, 0.75 + flightSpeedMultiplier * 0.25));
    } else {
      setPropSpeed(2.6);
      setThrustIntensity(0.18);
    }
  }, [isFlying, flightSpeedMultiplier]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;
    const root = rootRef.current;
    if (!root) return;

    const tierConfig = getAirshipTier(unit.tier);
    const speedMult = useAirshipStore.getState().flightSpeedMultiplier;
    const isDisrupted = isAirshipDisrupted(shipId);

    if (unit.flight.status === 'flying' && curveRef.current) {
      // Yulnet Sid disruption stutters flight speed & jolts ship angle without trapping coordinates
      const glitchThrottle = isDisrupted
        ? Math.sin(t * 24 + laneIndex) > 0.2
          ? 0.06
          : 0.34
        : 1.0;
      const nextProgress = Math.min(
        1,
        progressRef.current + dt * tierConfig.cruiseSpeed * speedMult * glitchThrottle,
      );
      progressRef.current = nextProgress;
      const eased = easeInOutCubic(nextProgress);

      curveRef.current.getPointAt(eased, posTmp.current);
      curveRef.current.getTangentAt(Math.min(0.995, eased), tangentTmp.current);

      const desiredHeading = Math.atan2(tangentTmp.current.x, tangentTmp.current.z);
      const yawDelta = shortestAngleDelta(headingRef.current, desiredHeading);
      headingRef.current += yawDelta * Math.min(1, dt * (4.2 + speedMult * 0.7));

      // Realistic climb nose-up pitch & smooth aerodynamic banking roll on turns
      const horizLen = Math.max(0.001, Math.hypot(tangentTmp.current.x, tangentTmp.current.z));
      const takeoffBoost = nextProgress < 0.18 ? -0.1 * Math.sin((nextProgress / 0.18) * Math.PI) : 0;
      const desiredPitch = -Math.atan2(tangentTmp.current.y, horizLen) * 0.62 + takeoffBoost;
      const desiredRoll = THREE.MathUtils.clamp(-yawDelta * 1.15, -0.34, 0.34);

      pitchRef.current = THREE.MathUtils.lerp(pitchRef.current, desiredPitch, Math.min(1, dt * 4.5));
      rollRef.current = THREE.MathUtils.lerp(rollRef.current, desiredRoll, Math.min(1, dt * 4.5));

      const jitterX = isDisrupted ? Math.sin(t * 42 + laneIndex) * 0.28 : 0;
      const jitterY = isDisrupted ? Math.cos(t * 38 + laneIndex) * 0.22 : 0;
      const jitterRoll = isDisrupted ? Math.sin(t * 32) * 0.16 : 0;
      root.position.set(posTmp.current.x + jitterX, posTmp.current.y + jitterY, posTmp.current.z);
      root.rotation.set(pitchRef.current, headingRef.current, rollRef.current + jitterRoll);

      if (nextProgress >= 1) {
        const destLabel = AIRSHIP_DOCK_LABELS[unit.flight.toDockId];
        completeShipFlight(shipId);
        showToast(
          `${unit.label} đã cập ${destLabel}`,
          `${tierConfig.name} sẵn sàng hành trình tiếp theo.`,
        );
      }
    } else if (unit.flight.status === 'docked') {
      const parkingSlot = computeParkingSlot(allShips, shipId, unit.flight.dockId);
      const anchor = getDockAnchor(unit.flight.dockId, parkingSlot);
      const hoverY = anchor.position.y + Math.sin(t * 1.15 + laneIndex * 1.5) * 0.36;
      const dockedJitterX = isDisrupted ? Math.sin(t * 44 + laneIndex) * 0.24 : 0;
      const dockedJitterZ = isDisrupted ? Math.cos(t * 39 + laneIndex) * 0.24 : 0;
      root.position.lerp(
        posTmp.current.set(
          anchor.position.x + dockedJitterX,
          hoverY,
          anchor.position.z + dockedJitterZ,
        ),
        Math.min(1, dt * (isDisrupted ? 12 : 4.2)),
      );

      const yawDelta = shortestAngleDelta(headingRef.current, anchor.headingY);
      headingRef.current += yawDelta * Math.min(1, dt * 3.5);
      pitchRef.current = THREE.MathUtils.lerp(
        pitchRef.current,
        Math.sin(t * 0.85 + laneIndex) * 0.025,
        Math.min(1, dt * 3),
      );
      rollRef.current = THREE.MathUtils.lerp(
        rollRef.current,
        Math.cos(t * 0.72 + laneIndex) * 0.03,
        Math.min(1, dt * 3),
      );
      root.rotation.set(pitchRef.current, headingRef.current, rollRef.current);
    }

    // Update shared live registry for CameraRig & AirshipVfx
    const live = airshipLiveRegistry[shipId];
    live.position.copy(root.position);
    live.headingY = headingRef.current;
    live.initialized = true;

    // Tier evolution morph spring & halo ring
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
        const ringRadius = 1.6 + p * 6.8;
        morphRingRef.current.scale.set(ringRadius, ringRadius, 1);
        const mat = morphRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = morphTimerRef.current * 0.78;
      }
    } else if (morphGroupRef.current && morphGroupRef.current.scale.x !== 1) {
      morphGroupRef.current.scale.setScalar(1);
    }
  });

  const handleShipClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const tier = getAirshipTier(unit.tier);
    selectShip(shipId);
    selectCameraPreset('airship');
    showToast(
      `Đang theo dõi ${unit.label} · ${tier.name}`,
      'Kéo chuột để xoay 360° hoặc điều phối điểm đến từ bảng Tàu Bay.',
    );
  };

  return (
    <>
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
          {unit.tier === 1 && (
            <AirshipTier1
              lampStrength={lampStrength}
              propellerSpeed={propSpeed}
              thrustIntensity={thrustIntensity}
            />
          )}
          {unit.tier === 2 && (
            <AirshipTier2
              lampStrength={lampStrength}
              propellerSpeed={propSpeed}
              thrustIntensity={thrustIntensity}
            />
          )}
          {unit.tier === 3 && (
            <AirshipTier3
              lampStrength={lampStrength}
              propellerSpeed={propSpeed}
              thrustIntensity={thrustIntensity}
            />
          )}
        </group>

        {/* Subtle Home-Island Faction Beacon Ring beneath selected ship */}
        {isSelected && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.65, 0]}>
            <ringGeometry
              args={[
                unit.tier === 3 ? 3.8 : unit.tier === 2 ? 2.5 : 1.7,
                unit.tier === 3 ? 4.2 : unit.tier === 2 ? 2.85 : 2.0,
                24,
              ]}
            />
            <meshBasicMaterial
              color={unit.accentColor}
              transparent
              opacity={0.42}
              side={2}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Expanding Evolution Halo Ring on Tier Switch */}
        <mesh ref={morphRingRef} visible={false} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2, 0]}>
          <ringGeometry args={[0.82, 1.0, 24]} />
          <meshBasicMaterial color="#7CF4FF" transparent opacity={0} side={2} depthWrite={false} />
        </mesh>

        {/* Yulnet Sid Airship Disruption Lightning & Glitch Cubes */}
        <AirshipGlitchVfx active={glitchActive} tier={unit.tier} />
      </group>

      {/* World-Space Flight Trail & Cloud Wake Particles */}
      <AirshipVfx
        shipId={shipId}
        tier={unit.tier}
        isFlying={isFlying}
        speedMultiplier={flightSpeedMultiplier}
        accentColor={unit.accentColor}
      />
    </>
  );
}
