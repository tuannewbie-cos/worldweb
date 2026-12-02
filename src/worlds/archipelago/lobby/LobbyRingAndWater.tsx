import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  ISLAND_SLOTS,
  LOBBY_OUTER_RADIUS,
  LOBBY_PLAZA_RADIUS,
  LOBBY_WATER_RADIUS,
} from '../config';
import { LobbyCommandDock } from '../docks/LobbyCommandDock';
import { InstancedPropGroup, type InstanceTransform } from '../themes/InstancedGroups';

interface LobbyRingAndWaterProps {
  lampStrength: number;
}

function createRingExtrusion(
  outerR: number,
  innerR: number,
  depth: number,
  segments: number,
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: segments,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function createOrganicTier(
  radiusTop: number,
  radiusBottom: number,
  height: number,
  radialSegments: number,
  seed: number,
  wobble: number,
): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegments, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const dist = Math.hypot(x, z);
    if (dist > 0.01) {
      const angle = Math.atan2(z, x);
      const scale =
        1 + (Math.sin(angle * 3 + seed) * 0.55 + Math.cos(angle * 5 - seed) * 0.35) * wobble;
      pos.setX(i, x * scale);
      pos.setZ(i, z * scale);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * 2x Expanded Pick Me Up Central Lobby Base (r = 54):
 * Monumental outer fortress ring with static snow caps, 4 color-coded LobbyCommandDocks,
 * 4 broad stone bridges over the turquoise icy lake, and a spacious 2x central citadel plaza.
 */
export function LobbyRingAndWater({ lampStrength }: LobbyRingAndWaterProps) {
  const stoneWallGeo = useMemo(
    () => createRingExtrusion(LOBBY_OUTER_RADIUS, LOBBY_WATER_RADIUS - 0.4, 5.2, 48),
    [],
  );
  const snowWallCapGeo = useMemo(
    () => createRingExtrusion(LOBBY_OUTER_RADIUS + 0.3, LOBBY_WATER_RADIUS - 0.6, 0.72, 48),
    [],
  );
  const innerLedgeGeo = useMemo(
    () => createRingExtrusion(LOBBY_WATER_RADIUS - 0.3, LOBBY_WATER_RADIUS - 2.0, 1.4, 48),
    [],
  );

  const centerBaseRock = useMemo(
    () => createOrganicTier(LOBBY_PLAZA_RADIUS, LOBBY_PLAZA_RADIUS - 1.6, 2.0, 24, 1.1, 0.03),
    [],
  );
  const centerSnow1 = useMemo(
    () => createOrganicTier(LOBBY_PLAZA_RADIUS + 0.2, LOBBY_PLAZA_RADIUS - 0.1, 0.48, 24, 1.1, 0.03),
    [],
  );
  const centerRock2 = useMemo(() => createOrganicTier(12.2, 13.0, 1.35, 16, 2.3, 0.03), []);
  const centerSnow2 = useMemo(() => createOrganicTier(12.35, 12.15, 0.38, 16, 2.3, 0.03), []);
  const undersideCore = useMemo(() => createOrganicTier(52.2, 4.8, 24.5, 20, 0.8, 0.065), []);

  // Instanced wall battlements around the 2x ring
  const battlementGeo = useMemo(() => new THREE.BoxGeometry(2.6, 1.1, 1.4), []);
  const battlementItems = useMemo<InstanceTransform[]>(() => {
    const items: InstanceTransform[] = [];
    const count = 48;
    const r = LOBBY_OUTER_RADIUS - 0.9;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      // Leave space at the 4 diagonal dock gates & 4 cardinal towers
      const modQuarter = ((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
      if (Math.abs(modQuarter - Math.PI / 4) < 0.14 || modQuarter < 0.1 || modQuarter > Math.PI / 2 - 0.1) {
        continue;
      }
      items.push({
        position: [Math.sin(a) * r, 5.45, Math.cos(a) * r],
        rotation: [0, a, 0],
      });
    }
    return items;
  }, []);

  useEffect(() => {
    return () => {
      stoneWallGeo.dispose();
      snowWallCapGeo.dispose();
      innerLedgeGeo.dispose();
      centerBaseRock.dispose();
      centerSnow1.dispose();
      centerRock2.dispose();
      centerSnow2.dispose();
      undersideCore.dispose();
    };
  }, [
    stoneWallGeo,
    snowWallCapGeo,
    innerLedgeGeo,
    centerBaseRock,
    centerSnow1,
    centerRock2,
    centerSnow2,
    undersideCore,
  ]);

  const watchtowerGlow = 0.3 + lampStrength * 2.2;
  const cardinalAngles = [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2];

  const iceFloes: Array<[number, number, number, number, number]> = [
    [34.5, 0.65, 11.2, 2.8, 0.72],
    [-35.2, 0.65, -10.4, 3.1, 0.8],
    [12.4, 0.65, -35.8, 2.6, 0.68],
    [-14.5, 0.65, 34.4, 2.9, 0.75],
    [39.5, 0.65, -2.4, 2.2, 0.58],
    [-39.2, 0.65, 3.2, 2.4, 0.62],
    [3.8, 0.65, 39.2, 2.5, 0.6],
    [-4.2, 0.65, -39.6, 2.3, 0.56],
  ];

  return (
    <group>
      {/* Monumental 2x Floating Underside Rock Core */}
      <mesh geometry={undersideCore} position={[0, -12.6, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#7C695B" roughness={0.94} flatShading />
      </mesh>
      {[
        [-24.5, -11.4, 21.0, 8.2, 15.6, 0.2, 0.26],
        [25.2, -10.8, 19.6, 7.8, 14.8, -0.18, -0.24],
        [-23.2, -12.0, -22.4, 8.6, 16.4, -0.22, 0.2],
        [24.0, -11.5, -21.2, 8.0, 15.2, 0.22, -0.22],
        [0, -17.5, 0, 10.2, 14.5, 0.05, 0.08],
      ].map(([x, y, z, r, h, rx, rz], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[rx, idx * 0.9, rz]} castShadow>
          <coneGeometry args={[r, h, 5]} />
          <meshStandardMaterial color="#6D5C50" roughness={0.95} flatShading />
        </mesh>
      ))}

      {/* Giant 2x Circular Fortress Stone Ring Wall */}
      <mesh geometry={stoneWallGeo} position={[0, -0.45, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#B59E88" roughness={0.88} flatShading />
      </mesh>
      <mesh geometry={innerLedgeGeo} position={[0, -0.3, 0]} receiveShadow>
        <meshStandardMaterial color="#958372" roughness={0.92} flatShading />
      </mesh>
      {/* Static White Snow Cap along the entire circular wall (NO falling snow) */}
      <mesh geometry={snowWallCapGeo} position={[0, 4.7, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#F2F6FA" roughness={0.82} flatShading />
      </mesh>

      {/* Instanced Fortress Wall Battlements */}
      <InstancedPropGroup geometry={battlementGeo} items={battlementItems} color="#A6907B" />

      {/* 4 Cardinal Perimeter Bastion Watchtowers */}
      {cardinalAngles.map((angle, idx) => {
        const r = LOBBY_OUTER_RADIUS - 2.6;
        return (
          <group
            key={idx}
            position={[Math.sin(angle) * r, 4.8, Math.cos(angle) * r]}
            rotation={[0, angle, 0]}
          >
            <mesh position={[0, 2.3, 0]} castShadow receiveShadow>
              <boxGeometry args={[5.4, 5.4, 5.4]} />
              <meshStandardMaterial color="#A89079" roughness={0.88} flatShading />
            </mesh>
            {[2.75, -2.75].map((wz, wIdx) => (
              <mesh key={wIdx} position={[0, 3.0, wz]}>
                <boxGeometry args={[1.15, 1.65, 0.1]} />
                <meshStandardMaterial
                  color="#FFF2CC"
                  emissive="#FFB24C"
                  emissiveIntensity={watchtowerGlow}
                  roughness={0.4}
                />
              </mesh>
            ))}
            <mesh position={[0, 6.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[4.6, 3.4, 4]} />
              <meshStandardMaterial color="#C88246" roughness={0.82} flatShading />
            </mesh>
            <mesh position={[0, 6.72, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[4.4, 3.15, 4]} />
              <meshStandardMaterial color="#F6F9FD" roughness={0.8} flatShading />
            </mesh>
          </group>
        );
      })}

      {/* 4 Grand Pick Me Up Lobby Command Docks + 4 Broad Stone Bridges over the Icy Lake */}
      {ISLAND_SLOTS.map((slot) => {
        const dx = slot.position[0];
        const dz = slot.position[2];
        const dist = Math.hypot(dx, dz);
        const dirX = dx / dist;
        const dirZ = dz / dist;
        const yaw = Math.atan2(dx, dz);
        const dockR = LOBBY_OUTER_RADIUS - 0.8;
        const bridgeMidR = 37.8;

        return (
          <group key={slot.id}>
            <LobbyCommandDock
              gateIndex={slot.index}
              lampStrength={lampStrength}
              position={[dirX * dockR, 4.4, dirZ * dockR]}
              rotationY={yaw}
            />

            {/* Broad Snow-Dusted Stone Bridge connecting Central Citadel Plaza to Outer Gate */}
            <group
              position={[dirX * bridgeMidR, 2.0, dirZ * bridgeMidR]}
              rotation={[0, yaw, 0]}
            >
              <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
                <boxGeometry args={[5.4, 0.52, 21.8]} />
                <meshStandardMaterial color="#B5A492" roughness={0.88} flatShading />
              </mesh>
              <mesh position={[0, 1.36, 0]} receiveShadow>
                <boxGeometry args={[4.5, 0.12, 21.4]} />
                <meshStandardMaterial color="#F3F7FB" roughness={0.82} flatShading />
              </mesh>
              {[-2.52, 2.52].map((px, pIdx) => (
                <group key={pIdx} position={[px, 1.72, 0]}>
                  <mesh castShadow>
                    <boxGeometry args={[0.42, 0.88, 21.6]} />
                    <meshStandardMaterial color="#9C8B79" roughness={0.9} flatShading />
                  </mesh>
                  <mesh position={[0, 0.5, 0]}>
                    <boxGeometry args={[0.48, 0.16, 21.65]} />
                    <meshStandardMaterial color="#F5F8FC" roughness={0.8} flatShading />
                  </mesh>
                </group>
              ))}
              {[-6.2, 0, 6.2].map((pz, pIdx) => (
                <mesh key={pIdx} position={[0, -0.5, pz]} castShadow receiveShadow>
                  <boxGeometry args={[4.6, 2.8, 1.65]} />
                  <meshStandardMaterial color="#8F7E6E" roughness={0.92} flatShading />
                </mesh>
              ))}
            </group>
          </group>
        );
      })}

      {/* Wide Turquoise Icy Sea / Lake inside the 2x circular stone wall */}
      <mesh position={[0, 0.45, 0]} receiveShadow>
        <cylinderGeometry args={[LOBBY_WATER_RADIUS, LOBBY_WATER_RADIUS, 0.3, 48]} />
        <meshStandardMaterial
          color="#46A6B5"
          emissive="#144452"
          emissiveIntensity={0.18}
          roughness={0.28}
          metalness={0.12}
          flatShading
        />
      </mesh>

      {/* Floating Snow-Capped Rocks & Ice Floes */}
      {iceFloes.map(([x, y, z, r, h], idx) => (
        <group key={idx} position={[x, y, z]} rotation={[0, idx * 1.1, 0]}>
          <mesh receiveShadow castShadow>
            <cylinderGeometry args={[r * 0.88, r * 1.12, h, 6]} />
            <meshStandardMaterial color="#8C97A1" roughness={0.86} flatShading />
          </mesh>
          <mesh position={[0, h * 0.55, 0]} receiveShadow>
            <cylinderGeometry args={[r * 0.85, r * 0.92, 0.22, 6]} />
            <meshStandardMaterial color="#EEF6FA" roughness={0.78} flatShading />
          </mesh>
        </group>
      ))}

      {/* Expanded 2x Central Snow Plaza rising from the Turquoise Lake (top y ~ 2.15) */}
      <mesh geometry={centerBaseRock} position={[0, 0.95, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#8E7B6A" roughness={0.9} flatShading />
      </mesh>
      <mesh geometry={centerSnow1} position={[0, 1.98, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#F2F6FA" roughness={0.82} flatShading />
      </mesh>

      {/* Paved Stone Central Assembly Courtyard Ring */}
      <mesh position={[0, 2.24, 0]} receiveShadow>
        <cylinderGeometry args={[18.8, 19.2, 0.14, 24]} />
        <meshStandardMaterial color="#D5CCB9" roughness={0.88} flatShading />
      </mesh>

      {/* Tier 2 Elevated Master Citadel Terrace (top y ~ 3.65) */}
      <mesh geometry={centerRock2} position={[0, 2.85, -2.5]} castShadow receiveShadow>
        <meshStandardMaterial color="#9A8877" roughness={0.9} flatShading />
      </mesh>
      <mesh geometry={centerSnow2} position={[0, 3.55, -2.5]} castShadow receiveShadow>
        <meshStandardMaterial color="#F6F9FD" roughness={0.8} flatShading />
      </mesh>

      {/* Grand Snow-Dusted Stone Staircase connecting Front Plaza to Master Citadel */}
      {[0, 1, 2, 3, 4].map((step) => (
        <mesh
          key={step}
          position={[0, 2.36 + step * 0.28, 10.6 - step * 0.72]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[6.2, 0.3, 0.84]} />
          <meshStandardMaterial
            color={step === 4 ? '#EFF3F7' : '#C8C1B6'}
            roughness={0.86}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}
