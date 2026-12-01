interface LobbyChristmasTreesProps {
  lampStrength: number;
}

interface ChristmasTreeProps {
  position: [number, number, number];
  scale: number;
  lampStrength: number;
}

const ORNAMENT_COLORS = ['#FF5A5F', '#FFD166', '#67E8F9', '#FF8C42'];

const ORNAMENT_OFFSETS: Array<[number, number, number]> = [
  [0.86, 1.05, 0.2],
  [-0.75, 1.08, 0.45],
  [0.12, 1.06, -0.88],
  [-0.3, 1.05, -0.78],
  [0.58, 1.72, -0.45],
  [-0.68, 1.7, -0.1],
  [0.25, 1.74, 0.65],
  [-0.36, 2.32, 0.34],
  [0.42, 2.35, -0.2],
  [0.02, 2.34, -0.48],
];

function ChristmasTree({ position, scale, lampStrength }: ChristmasTreeProps) {
  const bulbGlow = 0.55 + lampStrength * 2.4;
  const starGlow = 0.7 + lampStrength * 2.8;

  return (
    <group position={position} scale={scale}>
      {/* Trunk */}
      <mesh position={[0, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.24, 0.76, 6]} />
        <meshStandardMaterial color="#62412C" roughness={0.9} flatShading />
      </mesh>

      {/* Tier 1 bough + static snow cap */}
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <coneGeometry args={[1.15, 1.35, 7]} />
        <meshStandardMaterial color="#2D6A4F" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 1.24, 0]} receiveShadow>
        <coneGeometry args={[1.06, 1.12, 7]} />
        <meshStandardMaterial color="#F2F7FB" roughness={0.82} flatShading />
      </mesh>

      {/* Tier 2 bough + static snow cap */}
      <mesh position={[0, 1.9, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.88, 1.15, 7]} />
        <meshStandardMaterial color="#347A5B" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 1.98, 0]} receiveShadow>
        <coneGeometry args={[0.8, 0.96, 7]} />
        <meshStandardMaterial color="#F5F9FD" roughness={0.8} flatShading />
      </mesh>

      {/* Tier 3 top bough + static snow cap */}
      <mesh position={[0, 2.55, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.6, 0.92, 7]} />
        <meshStandardMaterial color="#3D8A67" roughness={0.84} flatShading />
      </mesh>
      <mesh position={[0, 2.63, 0]} receiveShadow>
        <coneGeometry args={[0.53, 0.76, 7]} />
        <meshStandardMaterial color="#F7FAFD" roughness={0.78} flatShading />
      </mesh>

      {/* Festive Emissive Christmas Ornaments (no pointLights for 60 FPS) */}
      {ORNAMENT_OFFSETS.map(([ox, oy, oz], idx) => {
        const col = ORNAMENT_COLORS[idx % ORNAMENT_COLORS.length];
        return (
          <mesh key={idx} position={[ox, oy, oz]}>
            <octahedronGeometry args={[0.095, 0]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={bulbGlow}
              roughness={0.32}
              flatShading
            />
          </mesh>
        );
      })}

      {/* Golden Christmas Star Topper */}
      <mesh position={[0, 3.22, 0]} rotation={[0, Math.PI / 4, 0]}>
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial
          color="#FFE680"
          emissive="#FFBE3B"
          emissiveIntensity={starGlow}
          roughness={0.28}
          flatShading
        />
      </mesh>
    </group>
  );
}

interface MiniSnowPineProps {
  position: [number, number, number];
  scale: number;
}

function MiniSnowPine({ position, scale }: MiniSnowPineProps) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.28, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.14, 0.56, 5]} />
        <meshStandardMaterial color="#674630" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.88, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.68, 1.0, 6]} />
        <meshStandardMaterial color="#387659" roughness={0.86} flatShading />
      </mesh>
      <mesh position={[0, 0.96, 0]}>
        <coneGeometry args={[0.61, 0.82, 6]} />
        <meshStandardMaterial color="#F4F8FC" roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0, 1.48, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.48, 0.82, 6]} />
        <meshStandardMaterial color="#448666" roughness={0.86} flatShading />
      </mesh>
      <mesh position={[0, 1.56, 0]}>
        <coneGeometry args={[0.42, 0.66, 6]} />
        <meshStandardMaterial color="#F7FAFD" roughness={0.78} flatShading />
      </mesh>
    </group>
  );
}

export function LobbyChristmasTrees({ lampStrength }: LobbyChristmasTreesProps) {
  return (
    <group>
      {/* 3 Grand Decorated Christmas Trees with Lights & Star Toppers */}
      <ChristmasTree position={[-3.2, 0.86, -2.5]} scale={1.18} lampStrength={lampStrength} />
      <ChristmasTree position={[1.95, 0.86, 3.5]} scale={0.98} lampStrength={lampStrength} />
      <ChristmasTree position={[-1.95, 0.86, 3.6]} scale={0.92} lampStrength={lampStrength} />

      {/* Supporting static snow-dusted pines framing the back ridge */}
      <MiniSnowPine position={[-4.4, 0.86, -0.4]} scale={0.95} />
      <MiniSnowPine position={[4.35, 0.86, -0.35]} scale={0.9} />
      <MiniSnowPine position={[0.4, 0.86, -4.45]} scale={1.08} />
      <MiniSnowPine position={[-1.55, 0.86, -4.25]} scale={0.82} />
    </group>
  );
}
