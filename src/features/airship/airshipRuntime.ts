import * as THREE from 'three';
import { ISLAND_SLOTS, LOBBY_OUTER_RADIUS, localToIslandWorld } from '@/worlds/archipelago/config';
import type { AirshipDockId, AirshipId } from './types';
import { isLobbyDock } from './registry';

export interface DockAnchor {
  position: THREE.Vector3;
  /** Y-axis heading so the ship's +Z bow faces cleanly outward along the departure corridor. */
  headingY: number;
  outwardDir: THREE.Vector3;
}

export interface AirshipLiveTransform {
  position: THREE.Vector3;
  headingY: number;
  isFlying: boolean;
  initialized: boolean;
}

function makeLiveTransform(): AirshipLiveTransform {
  return {
    position: new THREE.Vector3(0, 8, 0),
    headingY: 0,
    isFlying: false,
    initialized: false,
  };
}

/**
 * Shared mutable runtime registry updated in useFrame by each AirshipActor
 * and read smoothly by CameraRig (zero React re-renders per frame).
 */
export const airshipLiveRegistry: Record<AirshipId, AirshipLiveTransform> = {
  'island-1': makeLiveTransform(),
  'island-2': makeLiveTransform(),
  'island-3': makeLiveTransform(),
  'island-4': makeLiveTransform(),
};

/**
 * Non-overlapping staging offsets [lateral, vertical, forward] for up to 4 ships sharing one dock.
 * Ensures even four giant Tier-3 Battleships never intersect or clip into each other.
 */
const PARKING_SLOT_OFFSETS: ReadonlyArray<[number, number, number]> = [
  [0, 0, 0],
  [12.5, 2.0, 4.5],
  [-12.5, 2.0, 4.5],
  [0, 4.2, 13.5],
];

/**
 * Computes a collision-free mooring anchor just past the pier tip of any of the 8 docks
 * (4 Lobby Command Docks + 4 Player Island Docks), offset cleanly by `parkingSlot`.
 */
export function getDockAnchor(dockId: AirshipDockId, parkingSlot = 0): DockAnchor {
  const [lat, up, fwd] = PARKING_SLOT_OFFSETS[parkingSlot % PARKING_SLOT_OFFSETS.length];

  if (isLobbyDock(dockId)) {
    const gateNum = Number(dockId.replace('lobby-', '')) as 1 | 2 | 3 | 4;
    const slot = ISLAND_SLOTS.find((s) => s.index === gateNum) ?? ISLAND_SLOTS[0];
    const dx = slot.position[0];
    const dz = slot.position[2];
    const dist = Math.hypot(dx, dz);
    const dirX = dx / dist;
    const dirZ = dz / dist;
    const rightX = -dirZ;
    const rightZ = dirX;

    // 2x Lobby dock pier tip sits at r ~ 64.6; primary mooring sits at r = 73.2
    const moorR = LOBBY_OUTER_RADIUS + 19.2 + fwd;
    return {
      position: new THREE.Vector3(
        dirX * moorR + rightX * lat,
        8.6 + up,
        dirZ * moorR + rightZ * lat,
      ),
      headingY: Math.atan2(dirX, dirZ),
      outwardDir: new THREE.Vector3(dirX, 0, dirZ),
    };
  }

  const slot = ISLAND_SLOTS.find((s) => s.id === dockId) ?? ISLAND_SLOTS[0];
  // Island dock extends from z = 14.2 to z = 23.4; mooring hover point sits at local z = 31.8 facing Lobby
  const worldPos = localToIslandWorld(slot, lat, 5.4 + up, 31.8 + fwd);
  const outX = Math.sin(slot.rotationY);
  const outZ = Math.cos(slot.rotationY);
  return {
    position: new THREE.Vector3(...worldPos),
    headingY: slot.rotationY,
    outwardDir: new THREE.Vector3(outX, 0, outZ),
  };
}

/**
 * Builds a sweeping, collision-free 3D flight spline between any two docks across the cloud ocean.
 * Assigns slight altitude & lateral lane separation by `shipLaneIndex` so multiple ships
 * cruising simultaneously look cinematic and never collide.
 */
export function createFlightCurve(
  fromDockId: AirshipDockId,
  toDockId: AirshipDockId,
  fromSlot: number,
  toSlot: number,
  shipLaneIndex: number,
): THREE.CatmullRomCurve3 {
  const start = getDockAnchor(fromDockId, fromSlot);
  const end = getDockAnchor(toDockId, toSlot);

  const laneAltBoost = shipLaneIndex * 3.4;

  const depart = start.position
    .clone()
    .addScaledVector(start.outwardDir, 10.5)
    .add(new THREE.Vector3(0, 7.5 + laneAltBoost * 0.4, 0));

  const approach = end.position
    .clone()
    .addScaledVector(end.outwardDir, 10.5)
    .add(new THREE.Vector3(0, 7.5 + laneAltBoost * 0.4, 0));

  const mid = start.position.clone().lerp(end.position, 0.5);
  const horizontalDist = Math.hypot(
    end.position.x - start.position.x,
    end.position.z - start.position.z,
  );

  // Direct corridor between a Lobby gate and its facing island: graceful gentle lateral sweep
  if (horizontalDist < 62) {
    const tangentRight = new THREE.Vector3(-start.outwardDir.z, 0, start.outwardDir.x);
    const sideSign = shipLaneIndex % 2 === 0 ? 1 : -1;
    mid.addScaledVector(tangentRight, sideSign * (14 + shipLaneIndex * 3.5));
    mid.y = 21 + laneAltBoost;
    return new THREE.CatmullRomCurve3(
      [start.position.clone(), depart, mid, approach, end.position.clone()],
      false,
      'catmullrom',
      0.5,
    );
  }

  // Long cross-archipelago flights: cruise majestically above the 2x Master Spire (top y ~ 27)
  const midRadius = Math.hypot(mid.x, mid.z);
  if (midRadius < 68) {
    const dir = new THREE.Vector3(
      end.position.x - start.position.x,
      0,
      end.position.z - start.position.z,
    ).normalize();
    const perp = new THREE.Vector3(-dir.z, 0, dir.x);
    const sideSign = shipLaneIndex % 2 === 0 ? 1 : -1;
    mid.addScaledVector(perp, sideSign * (44 + shipLaneIndex * 5));
    mid.y = 35 + laneAltBoost;
  } else {
    mid.y = 28 + laneAltBoost;
  }

  return new THREE.CatmullRomCurve3(
    [start.position.clone(), depart, mid, approach, end.position.clone()],
    false,
    'catmullrom',
    0.5,
  );
}
