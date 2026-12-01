import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { InterpolatedAtmosphere } from '@/types/world';

interface ArchipelagoAtmosphereProps {
  atmosphere: InterpolatedAtmosphere;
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

const ARCHIPELAGO_CLOUDS: CloudSpec[] = [
  { angle: 0.15, radius: 42, y: 12.5, speed: 0.015, scale: 2.3 },
  { angle: 1.05, radius: 48, y: 15.2, speed: 0.012, scale: 2.7 },
  { angle: 2.05, radius: 39, y: -4.5, speed: 0.018, scale: 2.2 },
  { angle: 3.1, radius: 46, y: 13.8, speed: 0.014, scale: 2.5 },
  { angle: 4.15, radius: 44, y: -3.8, speed: 0.016, scale: 2.4 },
  { angle: 5.15, radius: 50, y: 16.0, speed: 0.011, scale: 2.8 },
  { angle: 5.85, radius: 36, y: -5.2, speed: 0.019, scale: 2.0 },
  { angle: 2.55, radius: 52, y: 11.2, speed: 0.013, scale: 2.5 },
];

/**
 * Sky dome, night stars, and drifting low-poly clouds for the 5-island Archipelago.
 * Intentionally has ZERO falling snow particles (static snow only per Phase 2 spec).
 */
export function ArchipelagoAtmosphere({ atmosphere }: ArchipelagoAtmosphereProps) {
  const cloudsRef = useRef<THREE.Group>(null);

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

  const starGeo = useMemo(() => {
    const count = 260;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.12 + Math.random() * 0.88);
      const r = 135;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  const cloudColor = useMemo(() => {
    const base = new THREE.Color('#FAF7F0');
    const skyTint = new THREE.Color(atmosphere.skyBottom);
    return `#${base.lerp(skyTint, 0.25).getHexString()}`;
  }, [atmosphere.skyBottom]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    skyMaterial.uniforms.uTopColor.value.set(atmosphere.skyTop);
    skyMaterial.uniforms.uBottomColor.value.set(atmosphere.skyBottom);

    if (cloudsRef.current) {
      cloudsRef.current.children.forEach((child, idx) => {
        const spec = ARCHIPELAGO_CLOUDS[idx];
        if (!spec) return;
        const a = spec.angle + t * spec.speed;
        child.position.set(
          Math.cos(a) * spec.radius,
          spec.y + Math.sin(t * 0.5 + idx) * 0.35,
          Math.sin(a) * spec.radius,
        );
        child.rotation.y = -a;
      });
    }
  });

  return (
    <group>
      {/* Large Gradient Sky Dome spanning the entire 5-island Archipelago */}
      <mesh material={skyMaterial} scale={[175, 175, 175]}>
        <sphereGeometry args={[1, 24, 16]} />
      </mesh>

      {/* Night Starfield */}
      {atmosphere.starOpacity > 0.03 && (
        <points geometry={starGeo}>
          <pointsMaterial
            color="#FFF7DF"
            size={0.55}
            transparent
            opacity={atmosphere.starOpacity}
            sizeAttenuation
            depthWrite={false}
          />
        </points>
      )}

      {/* Drifting Paper-Craft Low-Poly Clouds */}
      <group ref={cloudsRef}>
        {ARCHIPELAGO_CLOUDS.map((spec, idx) => (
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
    </group>
  );
}
