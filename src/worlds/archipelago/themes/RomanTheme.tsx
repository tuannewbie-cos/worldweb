import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { InstancedPropGroup, type InstanceTransform } from './InstancedGroups';

interface RomanThemeProps {
  lampStrength: number;
}

const Y = 1.45;

function createPedimentGeo(width: number, height: number, depth: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, height);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

function FlowerColonnade({
  position,
  rotationY,
}: {
  position: [number, number, number];
  rotationY: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-2.2, -0.75, 0.75, 2.2].map((cx, idx) => (
        <group key={idx} position={[cx, 0, 0]}>
          <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.62, 0.36, 0.62]} />
            <meshStandardMaterial color="#DFDAD0" roughness={0.88} flatShading />
          </mesh>
          <mesh position={[0, 1.75, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.22, 0.26, 2.85, 6]} />
            <meshStandardMaterial color="#EFECE6" roughness={0.85} flatShading />
          </mesh>
          <mesh position={[0, 3.25, 0]} castShadow>
            <boxGeometry args={[0.64, 0.26, 0.64]} />
            <meshStandardMaterial color="#DFDAD0" roughness={0.88} flatShading />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 3.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 0.48, 1.25]} />
        <meshStandardMaterial color="#F2EFE9" roughness={0.84} flatShading />
      </mesh>
      <mesh position={[0, 3.98, 0]} castShadow>
        <boxGeometry args={[5.05, 0.38, 0.96]} />
        <meshStandardMaterial color="#5C8E4B" roughness={0.86} flatShading />
      </mesh>
      {[-2.1, -1.25, -0.4, 0.45, 1.3, 2.1].map((fx, idx) => (
        <mesh key={idx} position={[fx, 4.3, idx % 2 === 0 ? 0.15 : -0.12]} castShadow>
          <dodecahedronGeometry args={[0.36, 0]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#DF483E' : '#F26B55'}
            roughness={0.78}
            flatShading
          />
        </mesh>
      ))}
      {[-2.0, -0.8, 0.6, 1.9].map((vx, idx) => {
        const len = 1.4 + (idx % 2) * 0.7;
        return (
          <mesh key={idx} position={[vx, 3.45 - len / 2, 0.62]}>
            <boxGeometry args={[0.22, len, 0.12]} />
            <meshStandardMaterial color="#4E8040" roughness={0.86} flatShading />
          </mesh>
        );
      })}
    </group>
  );
}

const CYPRESS_COORDS: Array<[number, number, number]> = [
  [-6.8, -6.4, 1.25], [-5.2, -8.4, 1.15], [-2.8, -9.6, 1.3],
  [2.8, -9.6, 1.28], [5.4, -8.2, 1.15], [7.2, -6.2, 1.22],
  [9.4, -2.5, 1.12], [9.8, 0.6, 1.05], [-9.8, 5.2, 1.15],
  [-7.2, 7.6, 1.05], [7.8, 6.8, 1.12], [4.4, 8.6, 1.0],
];

const OLIVE_TREES: Array<[number, number, number]> = [
  [8.2, -3.8, 1.15],
  [-8.6, 7.2, 1.1],
  [6.4, 8.2, 1.05],
  [-6.4, -8.2, 1.18],
];

export function RomanTheme({ lampStrength }: RomanThemeProps) {
  const outerPedimentGeo = useMemo(() => createPedimentGeo(7.2, 2.3, 5.8), []);
  const innerTympanumGeo = useMemo(() => createPedimentGeo(5.8, 1.65, 5.95), []);
  const cypressTrunkGeo = useMemo(() => new THREE.CylinderGeometry(0.14, 0.2, 1.2, 5), []);
  const cypressCrownGeo = useMemo(() => new THREE.ConeGeometry(0.75, 4.4, 6), []);

  useEffect(() => {
    return () => {
      outerPedimentGeo.dispose();
      innerTympanumGeo.dispose();
    };
  }, [outerPedimentGeo, innerTympanumGeo]);

  const cypressTrunks = useMemo<InstanceTransform[]>(
    () => CYPRESS_COORDS.map(([x, z, s]) => ({ position: [x, Y + 0.6 * s, z], scale: s })),
    [],
  );
  const cypressCrowns = useMemo<InstanceTransform[]>(
    () => CYPRESS_COORDS.map(([x, z, s]) => ({ position: [x, Y + 3.0 * s, z], scale: s })),
    [],
  );

  const brazierGlow = 0.42 + lampStrength * 2.35;

  return (
    <group>
      {/* Grand White Marble Courtyard Plaza */}
      <mesh position={[0, Y + 0.06, 2.2]} receiveShadow>
        <cylinderGeometry args={[7.8, 8.1, 0.14, 16]} />
        <meshStandardMaterial color="#E6E0D4" roughness={0.86} flatShading />
      </mesh>

      {/* REFLECTING POOL & 2-TIER ROMAN FOUNTAIN */}
      <group position={[0, Y + 0.12, 5.4]}>
        {/* Marble pool curb */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3.9, 0.36, 6.2]} />
          <meshStandardMaterial color="#EFECE6" roughness={0.84} flatShading />
        </mesh>
        {/* Reflecting turquoise water */}
        <mesh position={[0, 0.12, 0]} receiveShadow>
          <boxGeometry args={[3.35, 0.18, 5.65]} />
          <meshStandardMaterial
            color="#5BB8C8"
            emissive="#195A6B"
            emissiveIntensity={0.18}
            roughness={0.22}
            metalness={0.15}
            flatShading
          />
        </mesh>
        {/* 2-Tier Classical Roman Fountain at center of pool */}
        <group position={[0, 0.2, -1.3]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.35, 0.55, 1.1, 8]} />
            <meshStandardMaterial color="#EFECE6" roughness={0.84} flatShading />
          </mesh>
          <mesh position={[0, 1.1, 0]} castShadow>
            <cylinderGeometry args={[1.25, 0.65, 0.3, 8]} />
            <meshStandardMaterial color="#F4F1EB" roughness={0.84} flatShading />
          </mesh>
          <mesh position={[0, 1.65, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.35, 0.9, 8]} />
            <meshStandardMaterial color="#EFECE6" roughness={0.84} flatShading />
          </mesh>
          <mesh position={[0, 2.15, 0]} castShadow>
            <cylinderGeometry args={[0.72, 0.4, 0.24, 8]} />
            <meshStandardMaterial color="#F4F1EB" roughness={0.84} flatShading />
          </mesh>
          <mesh position={[0, 2.55, 0]}>
            <octahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial
              color="#9EEBFF"
              emissive="#4AC4E0"
              emissiveIntensity={0.25 + lampStrength * 0.8}
              roughness={0.25}
              flatShading
            />
          </mesh>
        </group>
      </group>

      {/* CLASSICAL ROMAN AQUEDUCT running along the West Edge */}
      <group position={[-8.8, Y, -0.8]} rotation={[0, 0.12, 0]}>
        {[-4.5, -1.5, 1.5, 4.5].map((az, idx) => (
          <mesh key={idx} position={[0, 2.1, az]} castShadow receiveShadow>
            <boxGeometry args={[1.1, 4.2, 0.95]} />
            <meshStandardMaterial color="#E5E0D6" roughness={0.88} flatShading />
          </mesh>
        ))}
        {/* Top aqueduct channel & flowing water */}
        <mesh position={[0, 4.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.35, 0.72, 10.6]} />
          <meshStandardMaterial color="#EFECE6" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 4.86, 0]}>
          <boxGeometry args={[0.85, 0.14, 10.4]} />
          <meshStandardMaterial color="#5EBAC9" roughness={0.25} flatShading />
        </mesh>
      </group>

      {/* MINI SEMICIRCULAR AMPHITHEATER / SCULPTED PLAZA on East Quadrant */}
      <group position={[7.0, Y + 0.08, 2.4]} rotation={[0, -0.85, 0]}>
        {[0, 1, 2].map((tier) => (
          <mesh key={tier} position={[0, 0.25 + tier * 0.42, 0]} castShadow receiveShadow>
            <cylinderGeometry
              args={[2.1 + tier * 0.72, 2.25 + tier * 0.72, 0.42, 10, 1, false, 0, Math.PI]}
            />
            <meshStandardMaterial
              color={tier % 2 === 0 ? '#E8E3D9' : '#DDD7CB'}
              roughness={0.88}
              flatShading
            />
          </mesh>
        ))}
        {/* Classical Marble Amphora Pedestal at center */}
        <mesh position={[0, 0.52, -0.4]} castShadow>
          <boxGeometry args={[0.85, 1.0, 0.85]} />
          <meshStandardMaterial color="#EFECE6" roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 1.38, -0.4]} castShadow>
          <dodecahedronGeometry args={[0.45, 0]} />
          <meshStandardMaterial color="#C86D52" roughness={0.78} flatShading />
        </mesh>
      </group>

      {/* MONUMENTAL ROMAN TEMPLE WITH TERRACOTTA PEDIMENT */}
      <group position={[0, Y, -5.2]}>
        <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.6, 1.3, 6.2]} />
          <meshStandardMaterial color="#DBD6CC" roughness={0.88} flatShading />
        </mesh>
        {/* Grand Wide Temple Steps */}
        {[0, 1, 2, 3, 4].map((step) => (
          <group key={step} position={[0, 0.14 + step * 0.25, 4.7 - step * 0.46]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[4.6, 0.26, 0.56]} />
              <meshStandardMaterial color="#CFC9BD" roughness={0.88} flatShading />
            </mesh>
            <mesh position={[0, 0.02, 0.01]} receiveShadow>
              <boxGeometry args={[2.3, 0.24, 0.56]} />
              <meshStandardMaterial
                color={step % 2 === 0 ? '#B57458' : '#799B80'}
                roughness={0.85}
                flatShading
              />
            </mesh>
          </group>
        ))}

        {/* Sanctuary Cella & Glowing Bronze Portal */}
        <mesh position={[0, 3.3, -0.4]} castShadow receiveShadow>
          <boxGeometry args={[5.0, 4.0, 4.2]} />
          <meshStandardMaterial color="#D8D3C8" roughness={0.88} flatShading />
        </mesh>
        <mesh position={[0, 2.95, 1.75]}>
          <boxGeometry args={[1.8, 2.9, 0.1]} />
          <meshStandardMaterial
            color="#FFECC2"
            emissive="#FFAD46"
            emissiveIntensity={0.22 + lampStrength * 2.05}
            roughness={0.48}
          />
        </mesh>

        {/* 6 Front Columns + 4 Side Columns */}
        {[
          [-3.1, 2.65], [-1.85, 2.65], [-0.62, 2.65], [0.62, 2.65], [1.85, 2.65], [3.1, 2.65],
          [-3.1, 0.85], [3.1, 0.85], [-3.1, -0.95], [3.1, -0.95],
        ].map(([cx, cz], idx) => (
          <group key={idx} position={[cx, 1.3, cz]}>
            <mesh position={[0, 2.0, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.26, 0.3, 3.8, 6]} />
              <meshStandardMaterial color="#F2EFE9" roughness={0.84} flatShading />
            </mesh>
            <mesh position={[0, 4.02, 0]} castShadow>
              <boxGeometry args={[0.74, 0.28, 0.74]} />
              <meshStandardMaterial color="#E5E0D6" roughness={0.86} flatShading />
            </mesh>
          </group>
        ))}

        {/* Entablature & Terracotta Triangular Pediment */}
        <mesh position={[0, 5.6, 0.05]} castShadow receiveShadow>
          <boxGeometry args={[7.7, 0.52, 6.2]} />
          <meshStandardMaterial color="#EFECE6" roughness={0.84} flatShading />
        </mesh>
        <mesh geometry={outerPedimentGeo} position={[0, 5.85, 0.05]} castShadow receiveShadow>
          <meshStandardMaterial color="#EFECE6" roughness={0.84} flatShading />
        </mesh>
        <mesh geometry={innerTympanumGeo} position={[0, 5.98, 0.05]}>
          <meshStandardMaterial color="#B84B3B" roughness={0.82} flatShading />
        </mesh>
        <mesh position={[-1.92, 7.05, 0.05]} rotation={[0, 0, 0.56]} castShadow>
          <boxGeometry args={[4.48, 0.22, 6.0]} />
          <meshStandardMaterial color="#C25442" roughness={0.82} flatShading />
        </mesh>
        <mesh position={[1.92, 7.05, 0.05]} rotation={[0, 0, -0.56]} castShadow>
          <boxGeometry args={[4.48, 0.22, 6.0]} />
          <meshStandardMaterial color="#C25442" roughness={0.82} flatShading />
        </mesh>

        {/* Glowing Classical Braziers */}
        {[-2.8, 2.8].map((bx, idx) => (
          <group key={idx} position={[bx, 1.3, 3.65]}>
            <mesh position={[0, 0.52, 0]} castShadow>
              <boxGeometry args={[0.72, 1.04, 0.72]} />
              <meshStandardMaterial color="#9E7964" roughness={0.88} flatShading />
            </mesh>
            <mesh position={[0, 1.25, 0]}>
              <octahedronGeometry args={[0.32, 0]} />
              <meshStandardMaterial
                color="#FFD37A"
                emissive="#FF8C32"
                emissiveIntensity={brazierGlow}
                roughness={0.35}
                flatShading
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Two Grand Flower Colonnades with Red Bougainvillea & Hanging Vines */}
      <FlowerColonnade position={[-5.4, Y, 3.2]} rotationY={1.15} />
      <FlowerColonnade position={[5.6, Y, -2.6]} rotationY={-0.65} />

      {/* Silver-Green Mediterranean Olive Trees */}
      {OLIVE_TREES.map(([ox, oz, sc], idx) => (
        <group key={idx} position={[ox, Y, oz]} scale={sc}>
          <mesh position={[0, 0.9, 0]} rotation={[0.08, 0, 0.08]} castShadow>
            <cylinderGeometry args={[0.18, 0.28, 1.85, 5]} />
            <meshStandardMaterial color="#786452" roughness={0.9} flatShading />
          </mesh>
          <mesh position={[0, 2.2, 0]} castShadow>
            <icosahedronGeometry args={[1.35, 0]} />
            <meshStandardMaterial color="#8AA684" roughness={0.86} flatShading />
          </mesh>
          <mesh position={[0.75, 1.9, 0.35]} castShadow>
            <icosahedronGeometry args={[0.88, 0]} />
            <meshStandardMaterial color="#9AB394" roughness={0.86} flatShading />
          </mesh>
        </group>
      ))}

      {/* Instanced Tall Mediterranean Cypress Trees (2 draw calls) */}
      <InstancedPropGroup geometry={cypressTrunkGeo} items={cypressTrunks} color="#6D503C" />
      <InstancedPropGroup geometry={cypressCrownGeo} items={cypressCrowns} color="#467546" />
    </group>
  );
}
