import * as THREE from 'three';
import { ISLAND_SLOTS, LOBBY_OUTER_RADIUS, localToIslandWorld } from '@/worlds/archipelago/config';
import type { AirshipDockId } from './types';

export interface DockAnchor {
  position: THREE.Vector3;
  /** Y-axis heading so the ship's +Z bow faces cleanly outward along the departure corridor. */
  headingY: number;
  outwardDir: THREE.Vector3;
}

/**
 * Shared mutable runtime transform updated in useFrame by AirshipActor
 * and read smoothly by CameraRig (zero React re-renders per frame).
 */
export const airshipLiveState = {
  position: new THREE.Vector3(27.5, 6.2, 27.5),
  headingY: Math.PI / 4,
  isFlying: false,
  initialized: false,
};

/**
 * Computes the safe hovering mooring anchor right past the pier tip of any dock
 * so even the giant Tier 3 Ram-Skull Battleship clears all pylons and windsocks.
 */
export function getDockAnchor(
  dockId: AirshipDockId,
  lobbyGateIndex: 1 | 2 | 3 | 4 = 4,
): DockAnchor {
  if (dockId === 'lobby') {
    const slot = ISLAND_SLOTS.find((s) => s.index === lobbyGateIndex) ?? ISLAND_SLOTS[3];
    const dx = slot.position[0];
    const dz = slot.position[2];
    const dist = Math.hypot(dx, dz);
    const dirX = dx / dist;
    const dirZ = dz / dist;
    // Pier tip sits at r ~ 32.45; mooring hover point sits at r = 39.2 (6.75 clear of tip)
    const moorR = LOBBY_OUTER_RADIUS + 12.2;
    return {
      position: new THREE.Vector3(dirX * moorR, 6.2, dirZ * moorR),
      headingY: Math.atan2(dirX, dirZ),
      outwardDir: new THREE.Vector3(dirX, 0, dirZ),
    };
  }

  const slot = ISLAND_SLOTS.find((s) => s.id === dockId) ?? ISLAND_SLOTS[0];
  // Island dock pier tip is at local z = 18.05; mooring point sits at local z = 24.6 facing Lobby
  const worldPos = localToIslandWorld(slot, 0, 4.4, 24.6);
  const outX = Math.sin(slot.rotationY);
  const outZ = Math.cos(slot.rotationY);
  return {
    position: new THREE.Vector3(...worldPos),
    headingY: slot.rotationY,
    outwardDir: new THREE.Vector3(outX, 0, outZ),
  };
}

/**
 * Builds a collision-free smooth 3D spline between any two Airship Docks.
 * Elevates gracefully over the mist cloud sea and arcs clear of the Central Lobby spire.
 */
export function createFlightCurve(
  fromDockId: AirshipDockId,
  toDockId: AirshipDockId,
  fromLobbyGate: 1 | 2 | 3 | 4,
  toLobbyGate: 1 | 2 | 3 | 4,
): THREE.CatmullRomCurve3 {
  const start = getDockAnchor(fromDockId, fromLobbyGate);
  const end = getDockAnchor(toDockId, toLobbyGate);

  const depart = start.position
    .clone()
    .addScaledVector(start.outwardDir, 5.5)
    .add(new THREE.Vector3(0, 5.5, 0));

  const approach = end.position
    .clone()
    .addScaledVector(end.outwardDir, 5.5)
    .add(new THREE.Vector3(0, 5.5, 0));

  const mid = start.position.clone().lerp(end.position, 0.5);
  const horizontalDist = Math.hypot(
    end.position.x - start.position.x,
    end.position.z - start.position.z,
  );

  // If flying directly between Lobby and the facing island (short corridor), sweep a scenic lateral arc
  if (horizontalDist < 22) {
    const tangentRight = new THREE.Vector3(-start.outwardDir.z, 0, start.outwardDir.x);
    mid.addScaledVector(tangentRight, 16);
    mid.y = 19.5;
    return new THREE.CatmullRomCurve3(
      [start.position.clone(), depart, mid, approach, end.position.clone()],
      false,
      'catmullrom',
      0.5,
    );
  }

  // Long inter-island flights: cruise majestically ABOVE the Lobby spire (max height ~16)
  // and gently offset radially so the hull never clips any castle turret or island cliff.
  const midRadius = Math.hypot(mid.x, mid.z);
  if (midRadius < 34) {
    const dir = new THREE.Vector3(
      end.position.x - start.position.x,
      0,
      end.position.z - start.position.z,
    ).normalize();
    const perp = new THREE.Vector3(-dir.z, 0, dir.x);
    mid.addScaledVector(perp, 24);
    mid.y = 26.5;
  } else {
    mid.y = 22.5;
  }

  return new THREE.CatmullRomCurve3(
    [start.position.clone(), depart, mid, approach, end.position.clone()],
    false,
    'catmullrom',
    0.5,
  );
}

export function getGateIndexForIsland(dockId: AirshipDockId): 1 | 2 | 3 | 4 {
  if (dockId === 'island-1') return 1;
  if (dockId === 'island-2') return 2;
  if (dockId === 'island-3') return 3;
  return 4;
}
