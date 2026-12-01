import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { InterpolatedAtmosphere } from '@/types/world';

interface AtmosphereProps {
  atmosphere: InterpolatedAtmosphere;
  isRaining: boolean;
}

const SKY_VERTEX_SHADER = `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAGMENT_SHADER = `
  uniform vec3 uTopColor;
  uniform vec3 uBottomColor;
  varying vec3 vWorldPos;
  void main() {
    float h = normalize(vWorldPos).y;
    float t = smoothstep(-0.22, 0.68, h);
    vec3 col = mix(uBottomColor, uTopColor, t);
    gl_FragColor = vec4(col, 1.0);
  }
`;

interface CloudSpec {
  angle: number;
  radius: number;
  y: number;
  speed: number;
  scale: number;
}

const CLOUD_SPECS: CloudSpec[] = [
  { angle: 0.25, radius: 19.5, y: 6.4, speed: 0.028, scale: 1.15 },
  { angle: 1.45, radius: 22.0, y: 7.6, speed: 0.022, scale: 1.35 },
  { angle: 2.65, radius: 18.8, y: 5.8, speed: 0.032, scale: 0.95 },
  { angle: 3.85, radius: 21.5, y: 7.0, speed: 0.024, scale: 1.25 },
  { angle: 4.95, radius: 20.2, y: 6.1, speed: 0.03, scale: 1.05 },
  { angle: 5.85, radius: 23.0, y: 8.2, speed: 0.019, scale: 1.3 },
];

export function Atmosphere({ atmosphere, isRaining }: AtmosphereProps) {
  const cloudsRef = useRef<THREE.Group>(null);
  const rainRef = useRef<THREE.InstancedMesh>(null);
  const firefliesRef = useRef<THREE.Group>(null);

  const skyMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERTEX_SHADER,
        fragmentShader: SKY_FRAGMENT_SHADER,
        uniforms: {
          uTopColor: { value: new THREE.Color(atmosphere.skyTop) },
          uBottomColor: { value: new THREE.Color(atmosphere.skyBottom) },
        },
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [],
  );

  // Pre-compute star positions on sky dome
  const starGeo = useMemo(() => {
    const count = 220;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.15 + Math.random() * 0.85);
      const r = 46;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  // Pre-compute raindrops state
  const rainDrops = useMemo(
    () =>
      Array.from({ length: 240 }, () => ({
        x: (Math.random() - 0.5) * 20,
        y: Math.random() * 16 - 2,
        z: (Math.random() - 0.5) * 20,
        speed: 10 + Math.random() * 5,
      })),
    [],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Pre-compute fireflies paths
  const fireflySpecs = useMemo(
    () =>
      Array.from({ length: 26 }, (_, idx) => ({
        baseX: Math.cos(idx * 1.9) * (1.2 + (idx % 5) * 0.95),
        baseY: 1.15 + (idx % 4) * 0.45,
        baseZ: Math.sin(idx * 1.9) * (1.2 + (idx % 5) * 0.95),
        speed: 0.7 + (idx % 5) * 0.22,
        phase: idx * 0.85,
      })),
    [],
  );

  // Cloud tint adapts to sunset / night / rain
  const cloudColor = useMemo(() => {
    const base = new THREE.Color('#FAF7F0');
    const skyTint = new THREE.Color(atmosphere.skyBottom);
    return `#${base.lerp(skyTint, isRaining ? 0.55 : 0.28).getHexString()}`;
  }, [atmosphere.skyBottom, isRaining]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    // Smoothly update sky gradient uniforms
    skyMaterial.uniforms.uTopColor.value.set(atmosphere.skyTop);
    skyMaterial.uniforms.uBottomColor.value.set(atmosphere.skyBottom);

    // Drift clouds gently around the island
    if (cloudsRef.current) {
      cloudsRef.current.children.forEach((child, idx) => {
        const spec = CLOUD_SPECS[idx];
        if (!spec) return;
        const a = spec.angle + t * spec.speed;
        child.position.set(
          Math.cos(a) * spec.radius,
          spec.y + Math.sin(t * 0.6 + idx) * 0.22,
          Math.sin(a) * spec.radius,
        );
        child.rotation.y = -a;
      });
    }

    // Update rain instanced streaks
    if (rainRef.current && isRaining) {
      for (let i = 0; i < rainDrops.length; i += 1) {
        const d = rainDrops[i];
        d.y -= d.speed * delta;
        d.x -= 1.2 * delta;
        if (d.y < -4.5) {
          d.y = 13.5;
          d.x = (Math.random() - 0.5) * 20;
          d.z = (Math.random() - 0.5) * 20;
        }
        dummy.position.set(d.x, d.y, d.z);
        dummy.rotation.set(0, 0, -0.09);
        dummy.updateMatrix();
        rainRef.current.setMatrixAt(i, dummy.matrix);
      }
      rainRef.current.instanceMatrix.needsUpdate = true;
    }

    // Update night fireflies
    if (firefliesRef.current && atmosphere.fireflyStrength > 0.04) {
      firefliesRef.current.children.forEach((child, idx) => {
        const spec = fireflySpecs[idx];
        if (!spec) return;
        child.position.set(
          spec.baseX + Math.sin(t * spec.speed + spec.phase) * 0.55,
          spec.baseY + Math.cos(t * spec.speed * 1.3 + spec.phase) * 0.32,
          spec.baseZ + Math.cos(t * spec.speed * 0.9 + spec.phase) * 0.55,
        );
        const pulse = 0.55 + Math.sin(t * 3.8 + spec.phase) * 0.45;
        child.scale.setScalar((0.032 + pulse * 0.03) * atmosphere.fireflyStrength);
      });
    }
  });

  return (
    <group>
      {/* Gradient Sky Dome */}
      <mesh material={skyMaterial} scale={[55, 55, 55]}>
        <sphereGeometry args={[1, 24, 16]} />
      </mesh>

      {/* Night Starfield */}
      {atmosphere.starOpacity > 0.03 && (
        <points geometry={starGeo}>
          <pointsMaterial
            color="#FFF7DF"
            size={0.22}
            transparent
            opacity={atmosphere.starOpacity}
            sizeAttenuation
            depthWrite={false}
          />
        </points>
      )}

      {/* Drifting Low-Poly Paper-Craft Clouds */}
      <group ref={cloudsRef}>
        {CLOUD_SPECS.map((spec, idx) => (
          <group key={idx} scale={spec.scale}>
            <mesh position={[0, 0, 0]}>
              <icosahedronGeometry args={[1.05, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.92} flatShading />
            </mesh>
            <mesh position={[0.92, -0.15, 0.12]}>
              <icosahedronGeometry args={[0.75, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.92} flatShading />
            </mesh>
            <mesh position={[-0.88, -0.18, -0.08]}>
              <icosahedronGeometry args={[0.72, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.92} flatShading />
            </mesh>
          </group>
        ))}
      </group>

      {/* Soft Rain Streaks */}
      {isRaining && (
        <instancedMesh ref={rainRef} args={[undefined, undefined, rainDrops.length]}>
          <boxGeometry args={[0.022, 0.62, 0.022]} />
          <meshBasicMaterial color="#DCEBF5" transparent opacity={0.55} />
        </instancedMesh>
      )}

      {/* Warm Glowing Night Fireflies */}
      {atmosphere.fireflyStrength > 0.04 && (
        <group ref={firefliesRef}>
          {fireflySpecs.map((_, idx) => (
            <mesh key={idx}>
              <octahedronGeometry args={[1, 0]} />
              <meshBasicMaterial color="#FFE98A" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
