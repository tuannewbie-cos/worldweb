import { useMemo } from 'react';
import * as THREE from 'three';

interface RomanThemeProps {
  lampStrength: number;
}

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

interface FlowerPergolaProps {
  position: [number, number, number];
  rotationY: number;
}

function FlowerPergola({ position, rotationY }: FlowerPergolaProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* 3 Classical White Columns */}
      {[-1.05, 0, 1.05].map((cx, idx) => (
        <group key={idx} position={[cx, 0, 0]}>
          <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.38, 0.2, 0.38]} />
            <meshStandardMaterial color="#DFDAD0" roughness={0.88} flatShading />
          </mesh>
          <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.13, 0.15, 1.48, 6]} />
            <meshStandardMaterial color="#EFECE6" roughness={0.85} flatShading />
          </mesh>
          <mesh position={[0, 1.7, 0]} castShadow>
            <boxGeometry args={[0.38, 0.16, 0.38]} />
            <meshStandardMaterial color="#DFDAD0" roughness={0.88} flatShading />
          </mesh>
        </group>
      ))}

      {/* White Stone Architrave / Planter Box on top */}
      <mesh position={[0, 1.92, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.65, 0.28, 0.72]} />
        <meshStandardMaterial color="#F2EFE9" roughness={0.84} flatShading />
      </mesh>

      {/* Lush Green Hedge Bed */}
      <mesh position={[0, 2.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.45, 0.24, 0.56]} />
        <meshStandardMaterial color="#5C8E4B" roughness={0.86} flatShading />
      </mesh>

      {/* Vibrant Red & Coral Roman Flower Clusters */}
      {[-0.95, -0.45, 0.05, 0.55, 0.98].map((fx, idx) => (
        <mesh key={idx} position={[fx, 2.34, idx % 2 === 0 ? 0.1 : -0.08]} castShadow>
          <dodecahedronGeometry args={[0.21, 0]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#DF483E' : '#F26B55'}
            roughness={0.78}
            flatShading
          />
        </mesh>
      ))}

      {/* Cascading Hanging Green Vines (Ref Image 3) */}
      {[-1.12, -0.52, 0.45, 1.08].map((vx, idx) => {
        const len = 0.75 + (idx % 2) * 0.42;
        return (
          <mesh key={idx} position={[vx, 1.88 - len / 2, 0.36]}>
            <boxGeometry args={[0.13, len, 0.08]} />
            <meshStandardMaterial color="#4E8040" roughness={0.86} flatShading />
          </mesh>
        );
      })}
    </group>
  );
}

export function RomanTheme({ lampStrength }: RomanThemeProps) {
  const outerPedimentGeo = useMemo(() => createPedimentGeo(3.6, 1.15, 2.85), []);
  const innerTympanumGeo = useMemo(() => createPedimentGeo(2.85, 0.82, 2.92), []);
  const brazierGlow = 0.4 + lampStrength * 2.3;

  return (
    <group>
      {/* Marble courtyard plaza tiles */}
      <mesh position={[0, 0.75, 1.35]} receiveShadow>
        <cylinderGeometry args={[3.3, 3.45, 0.08, 12]} />
        <meshStandardMaterial color="#E5DFD3" roughness={0.88} flatShading />
      </mesh>

      {/* GRAND CLASSICAL ROMAN TEMPLE (Ref Image 3) */}
      <group position={[0, 0.72, -1.35]}>
        {/* Elevated stone temple podium */}
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.75, 0.72, 3.05]} />
          <meshStandardMaterial color="#DBD6CC" roughness={0.88} flatShading />
        </mesh>
        {/* Terracotta & marble grand front staircase leading down to courtyard */}
        {[0, 1, 2, 3].map((step) => (
          <group key={step} position={[0, 0.1 + step * 0.16, 2.32 - step * 0.28]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[2.05, 0.16, 0.34]} />
              <meshStandardMaterial color="#CFC9BD" roughness={0.88} flatShading />
            </mesh>
            {/* Central terracotta-and-sage stair runner accent */}
            <mesh position={[0, 0.02, 0.01]} receiveShadow>
              <boxGeometry args={[1.15, 0.14, 0.34]} />
              <meshStandardMaterial
                color={step % 2 === 0 ? '#B57458' : '#799B80'}
                roughness={0.85}
                flatShading
              />
            </mesh>
          </group>
        ))}

        {/* Inner Sanctuary Cella Wall */}
        <mesh position={[0, 1.72, -0.25]} castShadow receiveShadow>
          <boxGeometry args={[2.45, 2.0, 2.05]} />
          <meshStandardMaterial color="#D8D3C8" roughness={0.88} flatShading />
        </mesh>
        {/* Recessed Warm Glowing Temple Portal */}
        <mesh position={[0, 1.55, 0.8]}>
          <boxGeometry args={[0.88, 1.48, 0.06]} />
          <meshStandardMaterial
            color="#FFECC2"
            emissive="#FFAD46"
            emissiveIntensity={0.2 + lampStrength * 1.95}
            roughness={0.48}
          />
        </mesh>

        {/* 4 Grand Front Columns + 2 Side Columns */}
        {[
          [-1.45, 1.32],
          [-0.55, 1.32],
          [0.55, 1.32],
          [1.45, 1.32],
          [-1.45, 0.0],
          [1.45, 0.0],
        ].map(([cx, cz], idx) => (
          <group key={idx} position={[cx, 0.72, cz]}>
            <mesh position={[0, 0.1, 0]} castShadow>
              <boxGeometry args={[0.42, 0.2, 0.42]} />
              <meshStandardMaterial color="#E5E0D6" roughness={0.86} flatShading />
            </mesh>
            <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.15, 0.17, 1.75, 6]} />
              <meshStandardMaterial color="#F2EFE9" roughness={0.84} flatShading />
            </mesh>
            <mesh position={[0, 1.98, 0]} castShadow>
              <boxGeometry args={[0.44, 0.16, 0.44]} />
              <meshStandardMaterial color="#E5E0D6" roughness={0.86} flatShading />
            </mesh>
          </group>
        ))}

        {/* Entablature Cornice Slab */}
        <mesh position={[0, 2.86, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[3.8, 0.28, 3.05]} />
          <meshStandardMaterial color="#EFECE6" roughness={0.84} flatShading />
        </mesh>

        {/* Classical Triangular Pediment with Terracotta Red Accent */}
        <mesh geometry={outerPedimentGeo} position={[0, 3.0, 0.02]} castShadow receiveShadow>
          <meshStandardMaterial color="#EFECE6" roughness={0.84} flatShading />
        </mesh>
        <mesh geometry={innerTympanumGeo} position={[0, 3.06, 0.02]}>
          <meshStandardMaterial color="#B84B3B" roughness={0.82} flatShading />
        </mesh>
        {/* Terracotta Roof Slopes */}
        <mesh position={[-0.95, 3.6, 0.02]} rotation={[0, 0, 0.56]} castShadow>
          <boxGeometry args={[2.22, 0.12, 2.95]} />
          <meshStandardMaterial color="#C25442" roughness={0.82} flatShading />
        </mesh>
        <mesh position={[0.95, 3.6, 0.02]} rotation={[0, 0, -0.56]} castShadow>
          <boxGeometry args={[2.22, 0.12, 2.95]} />
          <meshStandardMaterial color="#C25442" roughness={0.82} flatShading />
        </mesh>
        {/* Top Acroterion Finial */}
        <mesh position={[0, 4.3, 1.38]} castShadow>
          <octahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial color="#E8E2D5" roughness={0.82} flatShading />
        </mesh>

        {/* Glowing Bronze Brazier Pedestals flanking stairs */}
        {[-1.32, 1.32].map((bx, idx) => (
          <group key={idx} position={[bx, 0.72, 1.65]}>
            <mesh position={[0, 0.26, 0]} castShadow>
              <boxGeometry args={[0.38, 0.52, 0.38]} />
              <meshStandardMaterial color="#9E7964" roughness={0.88} flatShading />
            </mesh>
            <mesh position={[0, 0.62, 0]}>
              <octahedronGeometry args={[0.16, 0]} />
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

      {/* Two White Column Pergolas with Red Flowers & Hanging Green Vines */}
      <FlowerPergola position={[-2.95, 0.72, 1.5]} rotationY={0.42} />
      <FlowerPergola position={[2.95, 0.72, 1.5]} rotationY={-0.42} />

      {/* Cypress-style Mediterranean evergreen accents behind the temple */}
      {[
        [-2.85, 0.72, -2.15, 1.0],
        [2.85, 0.72, -2.05, 0.92],
        [0, 0.72, -3.75, 1.12],
      ].map(([cx, cy, cz, sc], idx) => (
        <group key={idx} position={[cx, cy, cz]} scale={sc}>
          <mesh position={[0, 0.32, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.11, 0.64, 5]} />
            <meshStandardMaterial color="#6D503C" roughness={0.9} flatShading />
          </mesh>
          <mesh position={[0, 1.55, 0]} castShadow>
            <coneGeometry args={[0.45, 2.25, 6]} />
            <meshStandardMaterial color="#4B7B4A" roughness={0.85} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}
