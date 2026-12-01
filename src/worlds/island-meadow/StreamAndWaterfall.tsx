import { useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useWorldStore } from '@/store/useWorldStore';

interface StreamAndWaterfallProps {
  lampStrength: number;
}

interface PaperBoatProps {
  initialT: number;
  sailColor: string;
  curve: THREE.CatmullRomCurve3;
}

function PaperBoat({ initialT, sailColor, curve }: PaperBoatProps) {
  const boatRef = useRef<THREE.Group>(null);
  const progressRef = useRef(initialT);
  const boostRef = useRef(0);
  const rockRef = useRef(0);
  const [hovered, setHovered] = useState(false);
  const showToast = useWorldStore((s) => s.showToast);

  useFrame((state, delta) => {
    if (!boatRef.current) return;
    const t = state.clock.elapsedTime;

    if (boostRef.current > 0) {
      boostRef.current = Math.max(0, boostRef.current - delta * 0.9);
    }
    if (rockRef.current > 0) {
      rockRef.current = Math.max(0, rockRef.current - delta * 1.4);
    }

    const speed = 0.022 + boostRef.current * 0.14;
    progressRef.current = (progressRef.current + delta * speed) % 0.84;
    const u = 0.08 + progressRef.current;

    const pos = curve.getPointAt(u);
    const tangent = curve.getTangentAt(u);
    const yaw = Math.atan2(tangent.x, tangent.z);

    boatRef.current.position.set(pos.x, pos.y + 0.07 + Math.sin(t * 2.8 + initialT * 10) * 0.025, pos.z);
    boatRef.current.rotation.y = yaw;
    boatRef.current.rotation.z =
      Math.sin(t * 2.2 + initialT * 8) * 0.06 + Math.sin(t * 14) * rockRef.current * 0.28;
    boatRef.current.rotation.x = Math.cos(t * 2.0) * 0.04 - boostRef.current * 0.12;
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    boostRef.current = 1;
    rockRef.current = 1;
    showToast('Thuyền giấy lướt sóng', 'Chiếc thuyền giấy khẽ nghiêng mình trôi nhanh theo dòng suối.');
  };

  return (
    <group
      ref={boatRef}
      scale={hovered ? 1.12 : 1}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Origami hull */}
      <mesh castShadow position={[0, 0.04, 0]} scale={[0.7, 0.45, 1.35]}>
        <octahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial color="#FAF4E8" roughness={0.7} flatShading />
      </mesh>
      {/* Center origami paper sail */}
      <mesh castShadow position={[0, 0.21, 0]}>
        <coneGeometry args={[0.14, 0.34, 4]} />
        <meshStandardMaterial color={sailColor} roughness={0.68} flatShading />
      </mesh>
    </group>
  );
}

export function StreamAndWaterfall({ lampStrength }: StreamAndWaterfallProps) {
  const foamGroupRef = useRef<THREE.Group>(null);
  const waterfallRef = useRef<THREE.Mesh>(null);

  const streamCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.35, 0.79, -5.2),
        new THREE.Vector3(0.05, 0.79, -2.8),
        new THREE.Vector3(-0.12, 0.79, -0.4),
        new THREE.Vector3(0.35, 0.79, 1.85),
        new THREE.Vector3(0.7, 0.79, 4.15),
        new THREE.Vector3(0.88, 0.77, 6.1),
      ]),
    [],
  );

  // Build flat ribbon stream geometry along the curve (CCW upward-facing normals)
  const streamGeometry = useMemo(() => {
    const segments = 36;
    const width = 0.84;
    const positions: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= segments; i += 1) {
      const u = i / segments;
      const pt = streamCurve.getPointAt(u);
      const tan = streamCurve.getTangentAt(u).normalize();
      const perp = new THREE.Vector3(-tan.z, 0, tan.x);
      const localWidth = width * (0.85 + Math.sin(u * Math.PI) * 0.25 + (u > 0.85 ? 0.14 : 0));

      const left = pt.clone().addScaledVector(perp, localWidth);
      const right = pt.clone().addScaledVector(perp, -localWidth);

      positions.push(left.x, left.y, left.z);
      positions.push(right.x, right.y, right.z);

      if (i < segments) {
        const base = i * 2;
        indices.push(base, base + 2, base + 1);
        indices.push(base + 1, base + 2, base + 3);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, [streamCurve]);

  // River pebbles along banks
  const pebbles = useMemo(() => {
    const list: Array<{ pos: [number, number, number]; scale: number; color: string }> = [];
    const palette = ['#C7BFB0', '#B3AB9C', '#D8D0C1', '#9E978B'];
    for (let i = 1; i < 16; i += 1) {
      const u = i / 16.5;
      const pt = streamCurve.getPointAt(u);
      const tan = streamCurve.getTangentAt(u).normalize();
      const perp = new THREE.Vector3(-tan.z, 0, tan.x);
      const side = i % 2 === 0 ? 1 : -1;
      const offset = 0.82 + ((i * 19) % 10) * 0.025;
      const p = pt.clone().addScaledVector(perp, side * offset);
      list.push({
        pos: [p.x, 0.77, p.z],
        scale: 0.13 + ((i * 7) % 5) * 0.03,
        color: palette[i % palette.length],
      });
    }
    return list;
  }, [streamCurve]);

  // Animated waterfall foam puffs
  const foamSpecs = useMemo(
    () => [
      { x: 0.55, y: 0.55, z: 6.1, r: 0.28, speed: 1.5, phase: 0.2 },
      { x: 0.92, y: 0.5, z: 6.18, r: 0.34, speed: 1.8, phase: 1.4 },
      { x: 1.24, y: 0.55, z: 6.08, r: 0.25, speed: 1.6, phase: 2.6 },
      { x: 0.52, y: -4.85, z: 6.28, r: 0.55, speed: 1.1, phase: 0.5 },
      { x: 0.96, y: -5.05, z: 6.38, r: 0.68, speed: 1.3, phase: 1.9 },
      { x: 1.34, y: -4.9, z: 6.22, r: 0.5, speed: 1.2, phase: 3.1 },
    ],
    [],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (waterfallRef.current) {
      waterfallRef.current.scale.x = 1 + Math.sin(t * 4.2) * 0.035;
    }
    if (foamGroupRef.current) {
      foamGroupRef.current.children.forEach((child, idx) => {
        const spec = foamSpecs[idx];
        if (!spec) return;
        const s = 0.88 + Math.sin(t * spec.speed + spec.phase) * 0.18;
        child.scale.setScalar(s);
        child.position.y = spec.y + Math.sin(t * spec.speed * 1.2 + spec.phase) * 0.1;
      });
    }
  });

  return (
    <group>
      {/* Stream water surface */}
      <mesh geometry={streamGeometry} receiveShadow>
        <meshStandardMaterial
          color="#5CC8CE"
          roughness={0.22}
          metalness={0.08}
          transparent
          opacity={0.95}
          side={THREE.DoubleSide}
          flatShading
        />
      </mesh>

      {/* Waterfall main cascade pouring off front edge */}
      <mesh ref={waterfallRef} position={[0.9, -2.15, 6.18]} rotation={[0.04, 0.08, 0]}>
        <boxGeometry args={[1.28, 5.7, 0.22]} />
        <meshStandardMaterial
          color="#72D3D6"
          roughness={0.18}
          transparent
          opacity={0.86}
          flatShading
        />
      </mesh>

      {/* Waterfall white highlight streak */}
      <mesh position={[0.78, -2.0, 6.32]} rotation={[0.04, 0.08, 0]}>
        <boxGeometry args={[0.28, 5.1, 0.08]} />
        <meshStandardMaterial color="#E6FAF9" roughness={0.35} transparent opacity={0.78} flatShading />
      </mesh>
      <mesh position={[1.12, -2.35, 6.32]} rotation={[0.04, 0.08, 0]}>
        <boxGeometry args={[0.16, 4.4, 0.08]} />
        <meshStandardMaterial color="#E6FAF9" roughness={0.35} transparent opacity={0.72} flatShading />
      </mesh>

      {/* Animated white foam at lip & mist below */}
      <group ref={foamGroupRef}>
        {foamSpecs.map((spec, idx) => (
          <mesh key={idx} position={[spec.x, spec.y, spec.z]}>
            <icosahedronGeometry args={[spec.r, 0]} />
            <meshStandardMaterial
              color="#F4FBFC"
              roughness={0.75}
              transparent
              opacity={0.88}
              flatShading
            />
          </mesh>
        ))}
      </group>

      {/* Wooden arched footbridge over the stream */}
      <group position={[0.38, 0.84, 2.05]} rotation={[0, -0.22, 0]}>
        {[-0.78, -0.52, -0.26, 0, 0.26, 0.52, 0.78].map((x, idx) => {
          const archY = Math.cos((x / 0.88) * (Math.PI / 2)) * 0.2;
          return (
            <mesh key={idx} castShadow receiveShadow position={[x, archY, 0]}>
              <boxGeometry args={[0.22, 0.08, 1.02]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#BE8A5B' : '#B27E51'}
                roughness={0.88}
                flatShading
              />
            </mesh>
          );
        })}

        {/* Bridge posts & rails */}
        {[-0.78, 0, 0.78].map((x, idx) => {
          const baseY = Math.cos((x / 0.88) * (Math.PI / 2)) * 0.2;
          return (
            <group key={idx}>
              <mesh castShadow position={[x, baseY + 0.26, 0.48]}>
                <boxGeometry args={[0.09, 0.5, 0.09]} />
                <meshStandardMaterial color="#8A5E3B" roughness={0.86} flatShading />
              </mesh>
              <mesh castShadow position={[x, baseY + 0.26, -0.48]}>
                <boxGeometry args={[0.09, 0.5, 0.09]} />
                <meshStandardMaterial color="#8A5E3B" roughness={0.86} flatShading />
              </mesh>
            </group>
          );
        })}

        {/* Handrails */}
        <mesh castShadow position={[0, 0.56, 0.48]}>
          <boxGeometry args={[1.68, 0.07, 0.07]} />
          <meshStandardMaterial color="#9E6E46" roughness={0.84} flatShading />
        </mesh>
        <mesh castShadow position={[0, 0.56, -0.48]}>
          <boxGeometry args={[1.68, 0.07, 0.07]} />
          <meshStandardMaterial color="#9E6E46" roughness={0.84} flatShading />
        </mesh>

        {/* Warm bridge lantern */}
        <group position={[0.78, 0.62, 0.48]}>
          <mesh>
            <octahedronGeometry args={[0.11, 0]} />
            <meshStandardMaterial
              color="#FFF0C8"
              emissive="#FFAE4A"
              emissiveIntensity={lampStrength * 2.2}
              roughness={0.4}
              flatShading
            />
          </mesh>
          {lampStrength > 0.12 && (
            <pointLight color="#FFB85C" intensity={lampStrength * 1.4} distance={4.5} decay={2} />
          )}
        </group>
      </group>

      {/* Riverbank pebbles */}
      {pebbles.map((p, idx) => (
        <mesh key={idx} position={p.pos} scale={[p.scale * 1.2, p.scale * 0.72, p.scale]} castShadow receiveShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={p.color} roughness={0.92} flatShading />
        </mesh>
      ))}

      {/* Two interactive paper boats gliding down the stream */}
      <PaperBoat initialT={0.14} sailColor="#EF9F85" curve={streamCurve} />
      <PaperBoat initialT={0.56} sailColor="#89BFD6" curve={streamCurve} />
    </group>
  );
}
