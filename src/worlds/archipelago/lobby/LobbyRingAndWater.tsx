import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ISLAND_SLOTS, LOBBY_OUTER_RADIUS, LOBBY_WATER_RADIUS } from '../config';
import { StationDock } from '../StationDock';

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

export function LobbyRingAndWater({ lampStrength }: LobbyRingAndWaterProps) {
  const stoneWallGeo = useMemo(
    () => createRingExtrusion(LOBBY_OUTER_RADIUS, LOBBY_WATER_RADIUS - 0.3, 3.6, 36),
    [],
  );
  const snowWallCapGeo = useMemo(
    () => createRingExtrusion(LOBBY_OUTER_RADIUS + 0.2, LOBBY_WATER_RADIUS - 0.45, 0.55, 36),
    [],
  );
  const innerLedgeGeo = useMemo(
    () => createRingExtrusion(LOBBY_WATER_RADIUS - 0.25, LOBBY_WATER_RADIUS - 1.35, 1.0, 36),
    [],
  );

  const centerBaseRock = useMemo(() => createOrganicTier(13.6, 12.6, 1.55, 16, 1.1, 0.05), []);
  const centerSnow1 = useMemo(() => createOrganicTier(13.75, 13.5, 0.42, 16, 1.1, 0.05), []);
  const centerRock2 = useMemo(() => createOrganicTier(8.35, 8.95, 1.05, 12, 2.3, 0.05), []);
  const centerSnow2 = useMemo(() => createOrganicTier(8.45, 8.35, 0.34, 12, 2.3, 0.05), []);
  const undersideCore = useMemo(() => createOrganicTier(26.1, 2.4, 13.8, 16, 0.8, 0.07), []);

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

  const watchtowerGlow = 0.25 + lampStrength * 2.1;

  // 4 cardinal perimeter watchtowers + 4 intermediate turrets
  const cardinalAngles = [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2];

  // Snow-topped rocky islets & ice floes scattered in the wide turquoise sea ring
  const iceFloes: Array<[number, number, number, number, number]> = [
    [16.2, 0.62, 6.2, 1.6, 0.55],
    [-17.4, 0.62, -5.8, 1.9, 0.65],
    [6.4, 0.62, -17.5, 1.5, 0.5],
    [-8.5, 0.62, 16.4, 1.75, 0.58],
    [19.8, 0.62, 1.4, 1.25, 0.42],
    [-19.2, 0.62, 1.9, 1.35, 0.48],
    [2.1, 0.62, 19.6, 1.45, 0.45],
    [-2.4, 0.62, -20.1, 1.3, 0.4],
  ];

  return (
    <group>
      {/* Monumental Floating Underside Rock Core */}
      <mesh geometry={undersideCore} position={[0, -7.2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#7C695B" roughness={0.94} flatShading />
      </mesh>
      {[
        [-12.5, -6.4, 10.5, 4.6, 8.8, 0.2, 0.26],
        [13.2, -6.0, 9.6, 4.4, 8.2, -0.18, -0.24],
        [-11.8, -6.8, -11.4, 4.8, 9.2, -0.22, 0.2],
        [12.2, -6.5, -10.8, 4.5, 8.6, 0.22, -0.22],
        [0, -9.8, 0, 5.4, 7.6, 0.05, 0.08],
      ].map(([x, y, z, r, h, rx, rz], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[rx, idx * 0.9, rz]} castShadow>
          <coneGeometry args={[r, h, 5]} />
          <meshStandardMaterial color="#6D5C50" roughness={0.95} flatShading />
        </mesh>
      ))}

      {/* Giant 2.5x Circular Stone Ring Wall */}
      <mesh geometry={stoneWallGeo} position={[0, -0.35, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#B9A089" roughness={0.88} flatShading />
      </mesh>
      <mesh geometry={innerLedgeGeo} position={[0, -0.25, 0]} receiveShadow>
        <meshStandardMaterial color="#968473" roughness={0.92} flatShading />
      </mesh>
      {/* Static White Snow Cap along the entire circular wall */}
      <mesh geometry={snowWallCapGeo} position={[0, 3.22, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#F2F6FA" roughness={0.82} flatShading />
      </mesh>

      {/* 4 Cardinal Perimeter Watchtowers with Static Snow Roofs */}
      {cardinalAngles.map((angle, idx) => {
        const r = LOBBY_OUTER_RADIUS - 1.5;
        return (
          <group
            key={idx}
            position={[Math.sin(angle) * r, 3.3, Math.cos(angle) * r]}
            rotation={[0, angle, 0]}
          >
            <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
              <boxGeometry args={[3.6, 3.6, 3.6]} />
              <meshStandardMaterial color="#AD947D" roughness={0.88} flatShading />
            </mesh>
            {/* Glowing watchtower windows */}
            <mesh position={[0, 1.9, 1.83]}>
              <boxGeometry args={[0.75, 1.1, 0.08]} />
              <meshStandardMaterial
                color="#FFF2CC"
                emissive="#FFB24C"
                emissiveIntensity={watchtowerGlow}
                roughness={0.42}
              />
            </mesh>
            <mesh position={[0, 1.9, -1.83]}>
              <boxGeometry args={[0.75, 1.1, 0.08]} />
              <meshStandardMaterial
                color="#FFF2CC"
                emissive="#FFB24C"
                emissiveIntensity={watchtowerGlow}
                roughness={0.42}
              />
            </mesh>
            {/* Timber roof + crisp static white snow cap */}
            <mesh position={[0, 4.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[3.15, 2.2, 4]} />
              <meshStandardMaterial color="#C88246" roughness={0.82} flatShading />
            </mesh>
            <mesh position={[0, 4.28, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[3.0, 2.05, 4]} />
              <meshStandardMaterial color="#F6F9FD" roughness={0.8} flatShading />
            </mesh>
          </group>
        );
      })}

      {/* 4 Grand Airship Dock Gates on Circular Wall + 4 Arched Stone Bridges over the Icy Lake */}
      {ISLAND_SLOTS.map((slot) => {
        const dx = slot.position[0];
        const dz = slot.position[2];
        const dist = Math.hypot(dx, dz);
        const dirX = dx / dist;
        const dirZ = dz / dist;
        const yaw = Math.atan2(dx, dz);
        const dockR = LOBBY_OUTER_RADIUS - 0.5;
        const bridgeMidR = 18.2;

        return (
          <group key={slot.id}>
            {/* Symmetrical Lobby Airship Dock facing satellite island */}
            <StationDock
              islandIndex={slot.index}
              lampStrength={lampStrength}
              variant="lobby"
              position={[dirX * dockR, 3.1, dirZ * dockR]}
              rotationY={yaw}
            />

            {/* Snow-Capped Arched Stone Bridge connecting central island to wall gate */}
            <group
              position={[dirX * bridgeMidR, 1.55, dirZ * bridgeMidR]}
              rotation={[0, yaw, 0]}
            >
              {/* Bridge deck */}
              <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
                <boxGeometry args={[3.1, 0.36, 11.2]} />
                <meshStandardMaterial color="#B5A492" roughness={0.88} flatShading />
              </mesh>
              {/* Static snow dusting along bridge deck */}
              <mesh position={[0, 0.94, 0]} receiveShadow>
                <boxGeometry args={[2.6, 0.1, 10.9]} />
                <meshStandardMaterial color="#F3F7FB" roughness={0.82} flatShading />
              </mesh>
              {/* Low stone parapets with snow caps */}
              {[-1.45, 1.45].map((px, pIdx) => (
                <group key={pIdx} position={[px, 1.2, 0]}>
                  <mesh castShadow>
                    <boxGeometry args={[0.28, 0.65, 11.1]} />
                    <meshStandardMaterial color="#9E8D7B" roughness={0.9} flatShading />
                  </mesh>
                  <mesh position={[0, 0.38, 0]}>
                    <boxGeometry args={[0.34, 0.14, 11.15]} />
                    <meshStandardMaterial color="#F5F8FC" roughness={0.8} flatShading />
                  </mesh>
                </group>
              ))}
              {/* Twin bridge support piers standing in the turquoise lake */}
              {[-2.8, 2.8].map((pz, pIdx) => (
                <mesh key={pIdx} position={[0, -0.35, pz]} castShadow receiveShadow>
                  <boxGeometry args={[2.8, 1.9, 1.1]} />
                  <meshStandardMaterial color="#8F7E6E" roughness={0.92} flatShading />
                </mesh>
              ))}
            </group>
          </group>
        );
      })}

      {/* Wide Turquoise Icy Sea / Lake inside the circular stone wall */}
      <mesh position={[0, 0.45, 0]} receiveShadow>
        <cylinderGeometry args={[LOBBY_WATER_RADIUS, LOBBY_WATER_RADIUS, 0.25, 36]} />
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
            <cylinderGeometry args={[r * 0.85, r * 0.92, 0.18, 6]} />
            <meshStandardMaterial color="#EEF6FA" roughness={0.78} flatShading />
          </mesh>
        </group>
      ))}

      {/* Multi-Tiered Central Snow Island rising from the Turquoise Lake */}
      <mesh geometry={centerBaseRock} position={[0, 0.9, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#8E7B6A" roughness={0.9} flatShading />
      </mesh>
      {/* Tier 1 Static White Snow Blanket (top at y ~ 1.85) */}
      <mesh geometry={centerSnow1} position={[0, 1.72, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#F2F6FA" roughness={0.82} flatShading />
      </mesh>

      {/* Tier 2 Elevated Castle Terrace */}
      <mesh geometry={centerRock2} position={[0, 2.38, -2.1]} castShadow receiveShadow>
        <meshStandardMaterial color="#9A8877" roughness={0.9} flatShading />
      </mesh>
      {/* Tier 2 Static Snow Blanket (top at y ~ 3.05) */}
      <mesh geometry={centerSnow2} position={[0, 2.95, -2.1]} castShadow receiveShadow>
        <meshStandardMaterial color="#F6F9FD" roughness={0.8} flatShading />
      </mesh>

      {/* Grand Snow-Dusted Stone Staircase connecting Front Plaza to Castle Terrace */}
      {[0, 1, 2, 3].map((step) => (
        <mesh
          key={step}
          position={[0, 2.02 + step * 0.27, 6.4 - step * 0.62]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[4.4, 0.28, 0.72]} />
          <meshStandardMaterial
            color={step === 3 ? '#EFF3F7' : '#C8C1B6'}
            roughness={0.86}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}
