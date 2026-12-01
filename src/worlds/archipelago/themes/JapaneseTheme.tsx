interface JapaneseThemeProps {
  lampStrength: number;
}

const BAMBOO_STALKS: Array<[number, number, number, number]> = [
  [-3.15, 0.72, 0.9, 3.6],
  [-3.45, 0.72, 0.55, 4.1],
  [-2.88, 0.72, 0.42, 3.2],
  [-3.32, 0.72, -0.1, 3.8],
  [-2.95, 0.72, -1.85, 3.7],
  [-3.35, 0.72, -2.15, 4.2],
  [-2.58, 0.72, -2.25, 3.1],
  [3.05, 0.72, 1.35, 3.9],
  [3.38, 0.72, 1.05, 3.4],
  [2.75, 0.72, 1.65, 3.2],
  [3.22, 0.72, -1.6, 4.0],
  [2.85, 0.72, -1.95, 3.5],
];

function SakuraTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.58, 0]} rotation={[0.05, 0, -0.06]} castShadow>
        <cylinderGeometry args={[0.1, 0.16, 1.2, 5]} />
        <meshStandardMaterial color="#6D4E3B" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 1.38, 0]} castShadow receiveShadow>
        <icosahedronGeometry args={[0.88, 0]} />
        <meshStandardMaterial color="#F4B6C7" roughness={0.82} flatShading />
      </mesh>
      <mesh position={[0.56, 1.18, 0.25]} castShadow>
        <icosahedronGeometry args={[0.54, 0]} />
        <meshStandardMaterial color="#FAD0DC" roughness={0.82} flatShading />
      </mesh>
      <mesh position={[-0.5, 1.22, -0.22]} castShadow>
        <icosahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial color="#F1A7BC" roughness={0.82} flatShading />
      </mesh>
    </group>
  );
}

function WoodenLantern({
  position,
  lanternGlow,
}: {
  position: [number, number, number];
  lanternGlow: number;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.26, 0]} castShadow>
        <boxGeometry args={[0.14, 0.52, 0.14]} />
        <meshStandardMaterial color="#6B4A34" roughness={0.88} flatShading />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <boxGeometry args={[0.24, 0.24, 0.24]} />
        <meshStandardMaterial
          color="#FFF2CC"
          emissive="#FFB24C"
          emissiveIntensity={lanternGlow}
          roughness={0.45}
        />
      </mesh>
      <mesh position={[0, 0.82, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[0.28, 0.18, 4]} />
        <meshStandardMaterial color="#5A7D49" roughness={0.85} flatShading />
      </mesh>
    </group>
  );
}

export function JapaneseTheme({ lampStrength }: JapaneseThemeProps) {
  const windowGlow = 0.22 + lampStrength * 2.1;
  const lanternGlow = 0.35 + lampStrength * 2.2;

  return (
    <group>
      {/* Stone stepping path from StationDock through Torii gate to Shrine */}
      {[3.8, 3.1, 2.3, 1.55, 0.85].map((z, idx) => (
        <mesh key={idx} position={[idx % 2 === 0 ? -0.1 : 0.1, 0.76, z]} receiveShadow>
          <cylinderGeometry args={[0.38, 0.42, 0.08, 6]} />
          <meshStandardMaterial color="#D4CEC2" roughness={0.9} flatShading />
        </mesh>
      ))}

      {/* Red Torii Gate near entrance */}
      <group position={[0, 0.72, 2.55]}>
        {[-1.08, 1.08].map((px, idx) => (
          <group key={idx} position={[px, 0, 0]}>
            <mesh position={[0, 0.15, 0]} castShadow>
              <boxGeometry args={[0.32, 0.3, 0.32]} />
              <meshStandardMaterial color="#3E3A36" roughness={0.9} flatShading />
            </mesh>
            <mesh position={[0, 1.32, 0]} castShadow>
              <cylinderGeometry args={[0.11, 0.13, 2.35, 6]} />
              <meshStandardMaterial color="#C94538" roughness={0.8} flatShading />
            </mesh>
          </group>
        ))}
        {/* Lower crossbeam (nuki) */}
        <mesh position={[0, 2.02, 0]} castShadow>
          <boxGeometry args={[2.75, 0.16, 0.16]} />
          <meshStandardMaterial color="#C94538" roughness={0.8} flatShading />
        </mesh>
        {/* Top lintel (kasagi) with warm timber cap */}
        <mesh position={[0, 2.48, 0]} castShadow>
          <boxGeometry args={[3.1, 0.22, 0.24]} />
          <meshStandardMaterial color="#B93B2E" roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0, 2.62, 0]} castShadow>
          <boxGeometry args={[3.22, 0.1, 0.28]} />
          <meshStandardMaterial color="#5E412D" roughness={0.85} flatShading />
        </mesh>
      </group>

      {/* 2-Story Japanese Pagoda Shrine (moss-green roofs + warm orange trim from Ref Image 2) */}
      <group position={[0, 0.72, -1.25]}>
        {/* Grey stone foundation plinth */}
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.36, 2.95]} />
          <meshStandardMaterial color="#8E9094" roughness={0.92} flatShading />
        </mesh>

        {/* Ground Floor Body */}
        <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.75, 1.15, 2.35]} />
          <meshStandardMaterial color="#F2E9DA" roughness={0.85} flatShading />
        </mesh>
        {/* Red timber corner pillars */}
        {[
          [-1.36, 0.92, 1.16],
          [1.36, 0.92, 1.16],
          [-1.36, 0.92, -1.16],
          [1.36, 0.92, -1.16],
        ].map(([x, y, z], idx) => (
          <mesh key={idx} position={[x, y, z]} castShadow>
            <boxGeometry args={[0.16, 1.18, 0.16]} />
            <meshStandardMaterial color="#BD4438" roughness={0.82} flatShading />
          </mesh>
        ))}

        {/* Ground Floor Glowing Shoji Entrance */}
        <mesh position={[0, 0.88, 1.19]}>
          <boxGeometry args={[1.22, 0.9, 0.05]} />
          <meshStandardMaterial
            color="#FFF2D0"
            emissive="#FFB64C"
            emissiveIntensity={windowGlow}
            roughness={0.45}
          />
        </mesh>
        <mesh position={[0, 0.88, 1.22]}>
          <boxGeometry args={[0.06, 0.92, 0.04]} />
          <meshStandardMaterial color="#5B3F2C" roughness={0.88} />
        </mesh>

        {/* Tier 1 Moss-Green Roof + Warm Orange Eaves Trim */}
        <mesh position={[0, 1.62, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.55, 0.14, 3.1]} />
          <meshStandardMaterial color="#DE803E" roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0, 2.02, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[2.68, 0.82, 4]} />
          <meshStandardMaterial color="#5D8B4C" roughness={0.82} flatShading />
        </mesh>

        {/* Second Floor Body */}
        <mesh position={[0, 2.66, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.95, 0.9, 1.68]} />
          <meshStandardMaterial color="#F3EADD" roughness={0.85} flatShading />
        </mesh>
        {/* Upper glowing shoji windows */}
        <mesh position={[0, 2.68, 0.86]}>
          <boxGeometry args={[0.92, 0.56, 0.05]} />
          <meshStandardMaterial
            color="#FFF2D0"
            emissive="#FFB64C"
            emissiveIntensity={windowGlow}
            roughness={0.45}
          />
        </mesh>

        {/* Tier 2 Moss-Green Roof + Warm Orange Trim & Crest */}
        <mesh position={[0, 3.16, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.62, 0.12, 2.3]} />
          <meshStandardMaterial color="#E08442" roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0, 3.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[1.98, 0.88, 4]} />
          <meshStandardMaterial color="#679654" roughness={0.82} flatShading />
        </mesh>
        {/* Swept orange roof ridge ornament */}
        <mesh position={[0, 4.08, 0]} castShadow>
          <boxGeometry args={[1.15, 0.14, 0.16]} />
          <meshStandardMaterial color="#E58A44" roughness={0.78} flatShading />
        </mesh>
      </group>

      {/* Tall Slender Green Bamboo Clusters */}
      {BAMBOO_STALKS.map(([bx, by, bz, h], idx) => (
        <group key={idx} position={[bx, by, bz]}>
          <mesh position={[0, h / 2, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.085, h, 5]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#6EA854' : '#80B864'}
              roughness={0.8}
              flatShading
            />
          </mesh>
          {/* Bamboo top foliage tuft */}
          <mesh position={[0.08, h - 0.15, 0]} rotation={[0, idx * 0.7, 0.35]}>
            <coneGeometry args={[0.24, 0.48, 5]} />
            <meshStandardMaterial color="#588E44" roughness={0.82} flatShading />
          </mesh>
        </group>
      ))}

      {/* 3 Pastel Pink Sakura Trees */}
      <SakuraTree position={[-2.45, 0.72, 2.2]} scale={0.96} />
      <SakuraTree position={[2.65, 0.72, -0.35]} scale={1.06} />
      <SakuraTree position={[-0.95, 0.72, -3.55]} scale={0.88} />

      {/* Grey Terraced Rock Outcrops with mossy tops (Ref Image 2) */}
      {[
        [2.25, 0.72, 2.35, 0.95, 1.3],
        [3.05, 0.72, 2.05, 0.65, 0.82],
        [-3.45, 0.72, -0.85, 0.82, 1.05],
        [1.55, 0.72, -3.35, 0.78, 0.95],
      ].map(([rx, ry, rz, rad, h], idx) => (
        <group key={idx} position={[rx, ry, rz]} rotation={[0, idx * 0.9, 0]}>
          <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[rad * 0.78, rad, h, 6]} />
            <meshStandardMaterial color="#8E9298" roughness={0.92} flatShading />
          </mesh>
          <mesh position={[0, h + 0.05, 0]} receiveShadow>
            <cylinderGeometry args={[rad * 0.72, rad * 0.8, 0.12, 6]} />
            <meshStandardMaterial color="#7BA65C" roughness={0.88} flatShading />
          </mesh>
        </group>
      ))}

      {/* Small Wooden Garden Lanterns */}
      <WoodenLantern position={[-1.45, 0.72, 1.65]} lanternGlow={lanternGlow} />
      <WoodenLantern position={[1.45, 0.72, 1.65]} lanternGlow={lanternGlow} />
      <WoodenLantern position={[-1.65, 0.72, 0.1]} lanternGlow={lanternGlow} />
    </group>
  );
}
