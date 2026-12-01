import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { InterpolatedAtmosphere } from '@/types/world';

interface ArchipelagoAtmosphereProps {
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

interface CloudPuff {
  angle: number;
  radius: number;
  y: number;
  speed: number;
  sx: number;
  sy: number;
  sz: number;
  phase: number;
}

/**
 * Sky dome, night stars, low-altitude mist cloud rings, drifting sky clouds,
 * and optional instanced rainfall across the 2.5x archipelago.
 * ZERO falling snow particles (static snow only on Winter Lobby).
 */
export function ArchipelagoAtmosphere({ atmosphere, isRaining }: ArchipelagoAtmosphereProps) {
  const mistCloudRef = useRef<THREE.InstancedMesh>(null);
  const skyCloudRef = useRef<THREE.InstancedMesh>(null);
  const rainRef = useRef<THREE.InstancedMesh>(null);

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
    const count = 340;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.1 + Math.random() * 0.9);
      const r = 420;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  // Low-altitude mist & cloud bank hugging cleanly beneath the Lobby and 4 islands
  const mistPuffs = useMemo<CloudPuff[]>(() => {
    const puffs: CloudPuff[] = [];
    // Inner mist ring beneath Lobby & airship corridors (r = 28..50)
    for (let i = 0; i < 36; i += 1) {
      const a = (i / 36) * Math.PI * 2 + (i % 3) * 0.08;
      puffs.push({
        angle: a,
        radius: 30 + (i % 4) * 5.2,
        y: -11.5 - (i % 3) * 2.6,
        speed: 0.008 + (i % 5) * 0.0018,
        sx: 6.8 + (i % 4) * 1.8,
        sy: 1.9 + (i % 3) * 0.55,
        sz: 5.4 + (i % 3) * 1.6,
        phase: i * 0.7,
      });
    }
    // Outer mist ring embracing beneath the 4 satellite islands (r = 62..100)
    for (let i = 0; i < 48; i += 1) {
      const a = (i / 48) * Math.PI * 2 + 0.14;
      puffs.push({
        angle: a,
        radius: 64 + (i % 5) * 9.0,
        y: -12.5 - (i % 4) * 2.8,
        speed: 0.0055 + (i % 4) * 0.0015,
        sx: 9.2 + (i % 4) * 2.4,
        sy: 2.2 + (i % 3) * 0.6,
        sz: 7.6 + (i % 3) * 2.0,
        phase: i * 0.52,
      });
    }
    return puffs;
  }, []);

  // Horizon sky clouds placed outside the overview camera radius so they never occlude islands
  const skyPuffs = useMemo<CloudPuff[]>(() => {
    const puffs: CloudPuff[] = [];
    for (let i = 0; i < 28; i += 1) {
      const a = (i / 28) * Math.PI * 2;
      puffs.push({
        angle: a,
        radius: 195 + (i % 4) * 22,
        y: 18 + (i % 5) * 8.5,
        speed: 0.005 + (i % 3) * 0.0018,
        sx: 11.5 + (i % 3) * 3.2,
        sy: 3.6 + (i % 3) * 0.9,
        sz: 8.2 + (i % 4) * 2.0,
        phase: i * 1.1,
      });
    }
    return puffs;
  }, []);

  // Instanced rain streaks spanning the expanded 2.5x archipelago
  const rainDrops = useMemo(
    () =>
      Array.from({ length: 520 }, () => ({
        x: (Math.random() - 0.5) * 165,
        y: Math.random() * 68 - 10,
        z: (Math.random() - 0.5) * 165,
        speed: 26 + Math.random() * 14,
      })),
    [],
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    return () => {
      skyMaterial.dispose();
      starGeo.dispose();
    };
  }, [skyMaterial, starGeo]);

  const mistColor = useMemo(() => {
    const base = new THREE.Color('#F8F5EE');
    const fogTint = new THREE.Color(atmosphere.fogColor);
    return `#${base.lerp(fogTint, isRaining ? 0.68 : 0.45).getHexString()}`;
  }, [atmosphere.fogColor, isRaining]);

  const cloudColor = useMemo(() => {
    const base = new THREE.Color('#FAF7F0');
    const skyTint = new THREE.Color(atmosphere.skyBottom);
    return `#${base.lerp(skyTint, isRaining ? 0.58 : 0.28).getHexString()}`;
  }, [atmosphere.skyBottom, isRaining]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const clampedDelta = Math.min(delta, 0.1);

    skyMaterial.uniforms.uTopColor.value.set(atmosphere.skyTop);
    skyMaterial.uniforms.uBottomColor.value.set(atmosphere.skyBottom);

    if (mistCloudRef.current) {
      for (let i = 0; i < mistPuffs.length; i += 1) {
        const p = mistPuffs[i];
        const a = p.angle + t * p.speed;
        dummy.position.set(
          Math.cos(a) * p.radius,
          p.y + Math.sin(t * 0.45 + p.phase) * 0.65,
          Math.sin(a) * p.radius,
        );
        dummy.rotation.set(0, -a, 0);
        dummy.scale.set(p.sx, p.sy, p.sz);
        dummy.updateMatrix();
        mistCloudRef.current.setMatrixAt(i, dummy.matrix);
      }
      mistCloudRef.current.instanceMatrix.needsUpdate = true;
    }

    if (skyCloudRef.current) {
      for (let i = 0; i < skyPuffs.length; i += 1) {
        const p = skyPuffs[i];
        const a = p.angle + t * p.speed;
        dummy.position.set(
          Math.cos(a) * p.radius,
          p.y + Math.sin(t * 0.4 + p.phase) * 0.9,
          Math.sin(a) * p.radius,
        );
        dummy.rotation.set(0, -a, 0);
        dummy.scale.set(p.sx, p.sy, p.sz);
        dummy.updateMatrix();
        skyCloudRef.current.setMatrixAt(i, dummy.matrix);
      }
      skyCloudRef.current.instanceMatrix.needsUpdate = true;
    }

    if (rainRef.current && isRaining) {
      for (let i = 0; i < rainDrops.length; i += 1) {
        const d = rainDrops[i];
        d.y -= d.speed * clampedDelta;
        d.x -= 3.2 * clampedDelta;
        if (d.y < -12) {
          d.y = 54;
          d.x = (Math.random() - 0.5) * 165;
          d.z = (Math.random() - 0.5) * 165;
        }
        dummy.position.set(d.x, d.y, d.z);
        dummy.rotation.set(0, 0, -0.1);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        rainRef.current.setMatrixAt(i, dummy.matrix);
      }
      rainRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Monumental Gradient Sky Dome (r = 520, zero clipping) */}
      <mesh material={skyMaterial} scale={[520, 520, 520]}>
        <sphereGeometry args={[1, 24, 16]} />
      </mesh>

      {/* Night Starfield */}
      {atmosphere.starOpacity > 0.03 && (
        <points geometry={starGeo}>
          <pointsMaterial
            color="#FFF7DF"
            size={1.45}
            transparent
            opacity={atmosphere.starOpacity}
            sizeAttenuation
            depthWrite={false}
          />
        </points>
      )}

      {/* Low-Altitude Soft Translucent Mist Cloud Layer */}
      <instancedMesh ref={mistCloudRef} args={[undefined, undefined, mistPuffs.length]}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial
          color={mistColor}
          transparent
          opacity={isRaining ? 0.55 : 0.42}
          roughness={0.96}
          depthWrite={false}
          flatShading
        />
      </instancedMesh>

      {/* Upper Drifting Paper-Craft Sky Clouds */}
      <instancedMesh ref={skyCloudRef} args={[undefined, undefined, skyPuffs.length]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={cloudColor}
          transparent
          opacity={0.86}
          roughness={0.92}
          flatShading
        />
      </instancedMesh>

      {/* Soft Instanced Rainfall Streaks (Never Snow) */}
      {isRaining && (
        <instancedMesh ref={rainRef} args={[undefined, undefined, rainDrops.length]}>
          <boxGeometry args={[0.07, 2.2, 0.07]} />
          <meshBasicMaterial color="#D8EBF7" transparent opacity={0.52} />
        </instancedMesh>
      )}
    </group>
  );
}
