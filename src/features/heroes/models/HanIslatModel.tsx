/**
 * Stylized low-poly prototype model for Han Islat (1★ EX Swordsman).
 * Compact dark light-armor silhouette carrying a sharp short sword.
 */
export function HanIslatModel() {
  return (
    <group scale={1.1}>
      {/* Boots */}
      <mesh position={[-0.14, 0.18, 0]} castShadow>
        <boxGeometry args={[0.16, 0.36, 0.22]} />
        <meshStandardMaterial color="#1E242E" roughness={0.82} flatShading />
      </mesh>
      <mesh position={[0.14, 0.18, 0]} castShadow>
        <boxGeometry args={[0.16, 0.36, 0.22]} />
        <meshStandardMaterial color="#1E242E" roughness={0.82} flatShading />
      </mesh>

      {/* Compact Dark Light Armor */}
      <mesh position={[0, 0.72, 0]} castShadow>
        <boxGeometry args={[0.48, 0.66, 0.28]} />
        <meshStandardMaterial color="#252C38" roughness={0.75} flatShading />
      </mesh>
      <mesh position={[0, 0.84, 0.15]}>
        <boxGeometry args={[0.34, 0.26, 0.06]} />
        <meshStandardMaterial color="#475569" roughness={0.55} metalness={0.4} flatShading />
      </mesh>
      {/* Shoulder Scarf */}
      <mesh position={[0, 1.06, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.3, 0.14, 6]} />
        <meshStandardMaterial color="#334155" roughness={0.8} flatShading />
      </mesh>

      {/* Head & Dark Short Hair */}
      <mesh position={[0, 1.32, 0]} castShadow>
        <dodecahedronGeometry args={[0.23, 0]} />
        <meshStandardMaterial color="#F2D6C4" roughness={0.72} flatShading />
      </mesh>
      <mesh position={[0, 1.4, -0.02]} castShadow>
        <dodecahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial color="#1E293B" roughness={0.75} flatShading />
      </mesh>

      {/* Sharp Short Sword in Right Hand */}
      <group position={[0.38, 0.74, 0.24]} rotation={[0.55, 0, -0.18]}>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.26, 6]} />
          <meshStandardMaterial color="#475569" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[0.22, 0.05, 0.06]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.56, 0]} castShadow>
          <boxGeometry args={[0.075, 0.78, 0.03]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.25} metalness={0.75} flatShading />
        </mesh>
      </group>
    </group>
  );
}
