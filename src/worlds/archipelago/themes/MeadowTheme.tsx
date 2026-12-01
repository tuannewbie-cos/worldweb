import { type ThreeEvent } from '@react-three/fiber';
import { useWorldStore } from '@/store/useWorldStore';

interface MeadowThemeProps {
  lampStrength: number;
}

function MiniPetPlot({
  position,
  label,
}: {
  position: [number, number, number];
  label: string;
}) {
  const showToast = useWorldStore((s) => s.showToast);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    showToast('Khu vực trồng Pet — Sắp ra mắt', `${label} · Dự kiến mở ở Phase 3`);
  };

  return (
    <group
      position={position}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 0.12, 0.8]} />
        <meshStandardMaterial color="#AC7D52" roughness={0.86} flatShading />
      </mesh>
      <mesh position={[0, 0.11, 0]} receiveShadow>
        <boxGeometry args={[0.66, 0.06, 0.66]} />
        <meshStandardMaterial color="#6D4F39" roughness={0.94} flatShading />
      </mesh>
      <mesh position={[0.3, 0.22, -0.28]} castShadow>
        <cylinderGeometry args={[0.02, 0.025, 0.28, 5]} />
        <meshStandardMaterial color="#8A613E" roughness={0.86} flatShading />
      </mesh>
      <mesh position={[0.31, 0.31, -0.28]}>
        <boxGeometry args={[0.18, 0.1, 0.03]} />
        <meshStandardMaterial color="#F2E7D3" roughness={0.8} flatShading />
      </mesh>
    </group>
  );
}

export function MeadowTheme({ lampStrength }: MeadowThemeProps) {
  const windowGlow = 0.2 + lampStrength * 2.05;
  const lanternGlow = 0.32 + lampStrength * 2.3;

  return (
    <group>
      {/* Cozy Phase-1 Inspired Wooden Teahouse */}
      <group position={[-1.45, 0.72, -1.25]} rotation={[0, 0.42, 0]}>
        <mesh position={[0, 0.12, 0.12]} castShadow receiveShadow>
          <boxGeometry args={[2.35, 0.24, 2.1]} />
          <meshStandardMaterial color="#9E9384" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0, 0.24, 0.25]} castShadow receiveShadow>
          <boxGeometry args={[2.45, 0.08, 2.3]} />
          <meshStandardMaterial color="#C69565" roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 0.88, -0.05]} castShadow receiveShadow>
          <boxGeometry args={[1.9, 1.22, 1.58]} />
          <meshStandardMaterial color="#F4EBDC" roughness={0.85} flatShading />
        </mesh>
        {/* Glowing Shoji Window */}
        <mesh position={[0, 0.82, 0.76]}>
          <boxGeometry args={[0.92, 0.9, 0.05]} />
          <meshStandardMaterial
            color="#FFF2D6"
            emissive="#FFB854"
            emissiveIntensity={windowGlow}
            roughness={0.48}
          />
        </mesh>
        {/* Terracotta Roof */}
        <mesh position={[0, 1.78, 0.02]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[1.95, 0.92, 4]} />
          <meshStandardMaterial color="#C87053" roughness={0.82} flatShading />
        </mesh>
        <mesh position={[-0.62, 1.9, -0.25]} castShadow>
          <boxGeometry args={[0.24, 0.52, 0.24]} />
          <meshStandardMaterial color="#9E897A" roughness={0.9} flatShading />
        </mesh>
        {/* Hanging Eaves Lantern */}
        <mesh position={[0.78, 1.32, 0.88]}>
          <dodecahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial
            color="#FFF0D4"
            emissive="#FFAD46"
            emissiveIntensity={lanternGlow}
            roughness={0.42}
            flatShading
          />
        </mesh>
        {/* Outdoor wooden tea table & teapot */}
        <group position={[0.75, 0.28, 1.32]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.36, 0.34, 0.05, 7]} />
            <meshStandardMaterial color="#B88356" roughness={0.85} flatShading />
          </mesh>
          <mesh position={[0, 0.11, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.13, 0.22, 6]} />
            <meshStandardMaterial color="#8A5F3D" roughness={0.88} flatShading />
          </mesh>
          <mesh position={[0, 0.31, 0]}>
            <dodecahedronGeometry args={[0.09, 0]} />
            <meshStandardMaterial color="#E6DDD0" roughness={0.45} flatShading />
          </mesh>
        </group>
      </group>

      {/* Turquoise Winding Stream & Pond */}
      {[
        [1.15, 0.74, -2.2, 0.95, 1.15, 0.15],
        [1.45, 0.74, -0.95, 0.85, 1.45, -0.18],
        [1.15, 0.74, 0.45, 0.85, 1.5, 0.28],
        [0.45, 0.74, 1.85, 0.95, 1.4, 0.45],
        [-0.35, 0.74, 2.9, 0.85, 1.1, 0.25],
      ].map(([x, y, z, w, l, rot], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[0, rot, 0]} receiveShadow>
          <boxGeometry args={[w, 0.07, l]} />
          <meshStandardMaterial
            color="#68B8C7"
            emissive="#1B5668"
            emissiveIntensity={0.14}
            roughness={0.28}
            flatShading
          />
        </mesh>
      ))}

      {/* Small Arched Wooden Bridge crossing the stream */}
      <group position={[0.82, 0.86, 1.18]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.55, 0.1, 0.85]} />
          <meshStandardMaterial color="#B58355" roughness={0.85} flatShading />
        </mesh>
        {[-0.38, 0.38].map((rz, idx) => (
          <group key={idx} position={[0, 0, rz]}>
            <mesh position={[0, 0.34, 0]} castShadow>
              <boxGeometry args={[1.48, 0.07, 0.07]} />
              <meshStandardMaterial color="#875D3B" roughness={0.86} flatShading />
            </mesh>
            {[-0.64, 0, 0.64].map((px, pIdx) => (
              <mesh key={pIdx} position={[px, 0.22, 0]} castShadow>
                <boxGeometry args={[0.07, 0.26, 0.07]} />
                <meshStandardMaterial color="#754F32" roughness={0.88} flatShading />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Signature Pastel Sakura, Maple & Pine Trees */}
      {/* Pastel Cherry Blossom */}
      <group position={[-2.95, 0.72, 1.45]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.15, 1.1, 5]} />
          <meshStandardMaterial color="#75533E" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0, 1.35, 0]} castShadow>
          <icosahedronGeometry args={[0.88, 0]} />
          <meshStandardMaterial color="#F3B7C4" roughness={0.82} flatShading />
        </mesh>
        <mesh position={[0.48, 1.15, 0.22]} castShadow>
          <icosahedronGeometry args={[0.52, 0]} />
          <meshStandardMaterial color="#F8CDD7" roughness={0.82} flatShading />
        </mesh>
      </group>

      {/* Warm Autumn Maple */}
      <group position={[2.85, 0.72, -1.75]}>
        <mesh position={[0, 0.52, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.14, 1.05, 5]} />
          <meshStandardMaterial color="#6D4E39" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0, 1.28, 0]} castShadow>
          <icosahedronGeometry args={[0.82, 0]} />
          <meshStandardMaterial color="#E6925C" roughness={0.84} flatShading />
        </mesh>
        <mesh position={[-0.45, 1.08, 0.25]} castShadow>
          <icosahedronGeometry args={[0.48, 0]} />
          <meshStandardMaterial color="#F0B06A" roughness={0.84} flatShading />
        </mesh>
      </group>

      {/* Two Soft Sage Pine Trees */}
      {[
        [0.45, 0.72, -3.35, 1.0],
        [-2.75, 0.72, -2.55, 0.88],
      ].map(([px, py, pz, sc], idx) => (
        <group key={idx} position={[px, py, pz]} scale={sc}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.13, 0.7, 5]} />
            <meshStandardMaterial color="#6D4E39" roughness={0.9} flatShading />
          </mesh>
          <mesh position={[0, 1.0, 0]} castShadow>
            <coneGeometry args={[0.68, 1.05, 6]} />
            <meshStandardMaterial color="#4D7E5C" roughness={0.85} flatShading />
          </mesh>
          <mesh position={[0, 1.55, 0]} castShadow>
            <coneGeometry args={[0.48, 0.88, 6]} />
            <meshStandardMaterial color="#5E916D" roughness={0.85} flatShading />
          </mesh>
        </group>
      ))}

      {/* 3 Compact Pet Plots awaiting Phase 3 */}
      <MiniPetPlot position={[2.45, 0.72, 1.65]} label="Ô Pet 1 · Bãi Bình Yên" />
      <MiniPetPlot position={[3.05, 0.72, 0.45]} label="Ô Pet 2 · Bãi Bình Yên" />
      <MiniPetPlot position={[2.15, 0.72, -0.55]} label="Ô Pet 3 · Bãi Bình Yên" />
    </group>
  );
}
