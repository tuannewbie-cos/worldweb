import type { HeroInstance } from '../types';

interface GenericRoleModelProps {
  hero: HeroInstance;
}

/**
 * Role-based low-poly stylized prototype model for canon 1★–3★ heroes
 * (Lancer spear, Archer bow, Tank shield, Blacksmith hammer, Assassin twin blades, Mage/Support staff).
 */
export function GenericRoleModel({ hero }: GenericRoleModelProps) {
  const { palette, role } = hero;

  return (
    <group scale={1.08}>
      {/* Legs */}
      <mesh position={[-0.14, 0.18, 0]} castShadow>
        <boxGeometry args={[0.16, 0.36, 0.2]} />
        <meshStandardMaterial color={palette.primary} roughness={0.82} flatShading />
      </mesh>
      <mesh position={[0.14, 0.18, 0]} castShadow>
        <boxGeometry args={[0.16, 0.36, 0.2]} />
        <meshStandardMaterial color={palette.primary} roughness={0.82} flatShading />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 0.72, 0]} castShadow>
        <boxGeometry args={[0.48, 0.66, 0.28]} />
        <meshStandardMaterial color={palette.primary} roughness={0.78} flatShading />
      </mesh>
      <mesh position={[0, 0.78, 0.15]}>
        <boxGeometry args={[0.32, 0.32, 0.05]} />
        <meshStandardMaterial color={palette.secondary} roughness={0.72} flatShading />
      </mesh>

      {/* Head & Hair */}
      <mesh position={[0, 1.32, 0]} castShadow>
        <dodecahedronGeometry args={[0.23, 0]} />
        <meshStandardMaterial color={palette.skin} roughness={0.72} flatShading />
      </mesh>
      <mesh position={[0, 1.4, -0.02]} castShadow>
        <dodecahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial color={palette.hair} roughness={0.75} flatShading />
      </mesh>

      {/* Role Signature Equipment */}
      {role === 'lancer' && (
        <group position={[0.38, 0.92, 0.15]} rotation={[0.18, 0, -0.08]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.032, 0.038, 2.05, 6]} />
            <meshStandardMaterial color="#7C4D2B" roughness={0.82} />
          </mesh>
          <mesh position={[0, 1.15, 0]}>
            <coneGeometry args={[0.085, 0.36, 4]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.3} metalness={0.7} flatShading />
          </mesh>
        </group>
      )}

      {role === 'archer' && (
        <group position={[0.36, 0.88, 0.2]} rotation={[0, 0.3, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.46, 0.035, 5, 10, Math.PI]} />
            <meshStandardMaterial color="#92400E" roughness={0.8} flatShading />
          </mesh>
        </group>
      )}

      {role === 'tank' && (
        <mesh position={[-0.36, 0.78, 0.22]} castShadow>
          <boxGeometry args={[0.1, 0.74, 0.52]} />
          <meshStandardMaterial color="#64748B" roughness={0.5} metalness={0.5} flatShading />
        </mesh>
      )}

      {role === 'blacksmith' && (
        <group position={[0.42, 0.82, 0.18]} rotation={[0.35, 0, -0.15]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.04, 0.045, 1.15, 6]} />
            <meshStandardMaterial color="#78350F" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.56, 0]} castShadow>
            <boxGeometry args={[0.44, 0.26, 0.24]} />
            <meshStandardMaterial color="#475569" roughness={0.45} metalness={0.6} flatShading />
          </mesh>
        </group>
      )}

      {role === 'assassin' && (
        <>
          <mesh position={[0.36, 0.66, 0.24]} rotation={[0.7, 0, -0.2]}>
            <boxGeometry args={[0.06, 0.58, 0.03]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.25} metalness={0.75} />
          </mesh>
          <mesh position={[-0.36, 0.66, 0.24]} rotation={[0.7, 0, 0.2]}>
            <boxGeometry args={[0.06, 0.58, 0.03]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.25} metalness={0.75} />
          </mesh>
        </>
      )}

      {(role === 'mage' || role === 'support') && (
        <group position={[0.38, 0.86, 0.15]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.032, 0.038, 1.75, 6]} />
            <meshStandardMaterial color="#6B4A32" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.94, 0]}>
            <octahedronGeometry args={[0.12, 0]} />
            <meshStandardMaterial
              color={palette.accent}
              emissive={palette.accent}
              emissiveIntensity={2.0}
              flatShading
            />
          </mesh>
        </group>
      )}

      {(role === 'swordsman' || role === 'anomaly') && (
        <mesh position={[0.36, 0.78, 0.22]} rotation={[0.5, 0, -0.15]} castShadow>
          <boxGeometry args={[0.075, 0.82, 0.035]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.3} metalness={0.7} />
        </mesh>
      )}
    </group>
  );
}
