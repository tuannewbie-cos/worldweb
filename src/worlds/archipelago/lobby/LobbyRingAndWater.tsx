import { useMemo } from 'react';
import * as THREE from 'three';
import { ISLAND_SLOTS, LOBBY_OUTER_RADIUS, LOBBY_WATER_RADIUS } from '../config';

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
    () => createRingExtrusion(LOBBY_OUTER_RADIUS, LOBBY_WATER_RADIUS - 0.15, 1.5, 28),
    [],
  );
  const snowWallCapGeo = useMemo(
    () => createRingExtrusion(LOBBY_OUTER_RADIUS + 0.08, LOBBY_WATER_RADIUS - 0.22, 0.24, 28),
    [],
  );
  const innerLedgeGeo = useMemo(
    () => createRingExtrusion(LOBBY_WATER_RADIUS - 0.1, LOBBY_WATER_RADIUS - 0.55, 0.45, 28),
    [],
  );

  const centerBaseRock = useMemo(() => createOrganicTier(5.6, 5.1, 0.72, 12, 1.1, 0.07), []);
  const centerSnow1 = useMemo(() => createOrganicTier(5.65, 5.55, 0.22, 12, 1.1, 0.07), []);
  const centerRock2 = useMemo(() => createOrganicTier(4.15, 4.4, 0.52, 10, 2.3, 0.06), []);
  const centerSnow2 = useMemo(() => createOrganicTier(4.2, 4.15, 0.18, 10, 2.3, 0.06), []);

  const undersideCore = useMemo(() => createOrganicTier(10.35, 1.1, 5.4, 14, 0.8, 0.08), []);

  const gateLanternGlow = 0.28 + lampStrength * 2.1;

  // 4 cardinal stone buttresses between the 4 diagonal dock gates
  const cardinalAngles = [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2];

  // Small decorative ice rocks & floes inside the ring lake
  const iceFloes: Array<[number, number, number, number]> = [
    [6.9, 0.27, 2.2, 0.55],
    [-7.1, 0.27, 1.8, 0.62],
    [2.4, 0.27, -7.2, 0.48],
    [-3.6, 0.27, -6.5, 0.52],
    [4.8, 0.27, 5.8, 0.44],
    [-5.6, 0.27, 4.8, 0.5],
  ];

  return (
    <group>
      {/* Floating tapered underside rock beneath the giant ring */}
      <mesh geometry={undersideCore} position={[0, -2.85, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#7C695B" roughness={0.94} flatShading />
      </mesh>
      {[
        [-5.2, -2.5, 4.2, 1.8, 3.4, 0.22, 0.28],
        [5.4, -2.4, 3.8, 1.7, 3.2, -0.2, -0.25],
        [-4.8, -2.7, -4.6, 1.9, 3.6, -0.24, 0.22],
        [4.9, -2.6, -4.4, 1.75, 3.3, 0.22, -0.24],
      ].map(([x, y, z, r, h, rx, rz], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[rx, idx * 0.9, rz]} castShadow>
          <coneGeometry args={[r, h, 5]} />
          <meshStandardMaterial color="#6D5C50" roughness={0.95} flatShading />
        </mesh>
      ))}

      {/* Giant circular stone ring wall */}
      <mesh geometry={stoneWallGeo} position={[0, -0.15, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#B9A089" roughness={0.88} flatShading />
      </mesh>
      {/* Inner water rim stone ledge */}
      <mesh geometry={innerLedgeGeo} position={[0, -0.1, 0]} receiveShadow>
        <meshStandardMaterial color="#968473" roughness={0.92} flatShading />
      </mesh>
      {/* Static clean white snow cap along top of circular wall */}
      <mesh geometry={snowWallCapGeo} position={[0, 1.35, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#F2F6FA" roughness={0.82} flatShading />
      </mesh>

      {/* 4 Cardinal stone bastion towers on the outer wall */}
      {cardinalAngles.map((angle, idx) => {
        const r = LOBBY_OUTER_RADIUS - 0.55;
        return (
          <group
            key={idx}
            position={[Math.sin(angle) * r, 0.72, Math.cos(angle) * r]}
            rotation={[0, angle, 0]}
          >
            <mesh castShadow receiveShadow>
              <boxGeometry args={[2.0, 1.78, 1.85]} />
              <meshStandardMaterial color="#AD947D" roughness={0.88} flatShading />
            </mesh>
            {/* Static snow cap on bastion */}
            <mesh position={[0, 0.98, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.12, 0.24, 1.98]} />
              <meshStandardMaterial color="#F5F8FC" roughness={0.8} flatShading />
            </mesh>
          </group>
        );
      })}

      {/* 4 Dock Gates on the circular wall facing straight toward the 4 satellite islands */}
      {ISLAND_SLOTS.map((slot) => {
        const dx = slot.position[0];
        const dz = slot.position[2];
        const dist = Math.hypot(dx, dz);
        const dirX = dx / dist;
        const dirZ = dz / dist;
        const gateR = LOBBY_OUTER_RADIUS - 0.35;
        const yaw = Math.atan2(dx, dz);

        return (
          <group
            key={slot.id}
            position={[dirX * gateR, 0.72, dirZ * gateR]}
            rotation={[0, yaw, 0]}
          >
            {/* Left & Right stone portal pillars */}
            <mesh position={[-1.05, 0.85, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.56, 2.2, 0.72]} />
              <meshStandardMaterial color="#A78E77" roughness={0.88} flatShading />
            </mesh>
            <mesh position={[1.05, 0.85, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.56, 2.2, 0.72]} />
              <meshStandardMaterial color="#A78E77" roughness={0.88} flatShading />
            </mesh>
            {/* Timber gate crossbeam + snow cap */}
            <mesh position={[0, 2.02, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.9, 0.32, 0.78]} />
              <meshStandardMaterial color="#6D4B34" roughness={0.85} flatShading />
            </mesh>
            <mesh position={[0, 2.24, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.98, 0.16, 0.84]} />
              <meshStandardMaterial color="#F5F8FC" roughness={0.8} flatShading />
            </mesh>
            {/* Small projecting wooden dock pier facing satellite island */}
            <mesh position={[0, 0.2, 1.05]} castShadow receiveShadow>
              <boxGeometry args={[1.65, 0.18, 1.55]} />
              <meshStandardMaterial color="#9E7149" roughness={0.86} flatShading />
            </mesh>
            {/* Emissive gate lanterns */}
            {[-0.85, 0.85].map((lx, lIdx) => (
              <mesh key={lIdx} position={[lx, 1.68, 0.35]}>
                <octahedronGeometry args={[0.16, 0]} />
                <meshStandardMaterial
                  color="#FFF2D0"
                  emissive="#FFB24C"
                  emissiveIntensity={gateLanternGlow}
                  roughness={0.4}
                  flatShading
                />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* Turquoise icy sea / lake inside the circular stone ring */}
      <mesh position={[0, 0.18, 0]} receiveShadow>
        <cylinderGeometry args={[LOBBY_WATER_RADIUS, LOBBY_WATER_RADIUS, 0.16, 28]} />
        <meshStandardMaterial
          color="#46A6B5"
          emissive="#144452"
          emissiveIntensity={0.18}
          roughness={0.28}
          metalness={0.12}
          flatShading
        />
      </mesh>

      {/* Static snow-topped ice floes & shoreline stones */}
      {iceFloes.map(([x, y, z, r], idx) => (
        <group key={idx} position={[x, y, z]} rotation={[0, idx * 1.1, 0]}>
          <mesh receiveShadow>
            <cylinderGeometry args={[r, r * 1.12, 0.14, 6]} />
            <meshStandardMaterial color="#DDF0F6" roughness={0.65} flatShading />
          </mesh>
        </group>
      ))}

      {/* Multi-tiered central island rising from the turquoise lake */}
      <mesh geometry={centerBaseRock} position={[0, 0.38, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#8E7B6A" roughness={0.9} flatShading />
      </mesh>
      {/* Tier 1 clean white static snow blanket (top at y ~ 0.85) */}
      <mesh geometry={centerSnow1} position={[0, 0.78, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#F2F6FA" roughness={0.82} flatShading />
      </mesh>

      {/* Tier 2 central terrace */}
      <mesh geometry={centerRock2} position={[0, 1.05, -0.35]} castShadow receiveShadow>
        <meshStandardMaterial color="#9A8877" roughness={0.9} flatShading />
      </mesh>
      {/* Tier 2 static snow blanket (top at y ~ 1.38) */}
      <mesh geometry={centerSnow2} position={[0, 1.32, -0.35]} castShadow receiveShadow>
        <meshStandardMaterial color="#F6F9FD" roughness={0.8} flatShading />
      </mesh>

      {/* Snow-dusted stone steps leading up to the Grand Hall terrace */}
      {[0, 1, 2].map((step) => (
        <mesh
          key={step}
          position={[0, 0.92 + step * 0.16, 3.85 - step * 0.36]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[2.1, 0.16, 0.42]} />
          <meshStandardMaterial color={step === 2 ? '#ECEFF3' : '#C8C1B6'} roughness={0.85} flatShading />
        </mesh>
      ))}
    </group>
  );
}
