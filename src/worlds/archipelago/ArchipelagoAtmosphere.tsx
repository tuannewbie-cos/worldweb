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
 * Sky dome (r=1650), starfield, dense 3-tier InstancedMesh cloud ocean
 * (low cloud sea, mid-altitude drifting corridor clouds, high horizon clouds),
 * and optional instanced rainfall. ZERO falling snow particles.
 */
export function ArchipelagoAtmosphere({ atmosphere, isRaining }: ArchipelagoAtmosphereProps) {
  const seaCloudRef = useRef<THREE.InstancedMesh>(null);
  const corridorCloudRef = useRef<THREE.InstancedMesh>(null);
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
    const count = 480;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.08 + Math.random() * 0.92);
      const r = 1350;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  // Layer 1: Dense sweeping sea of clouds beneath the entire archipelago (176 puffs)
  const seaPuffs = useMemo<CloudPuff[]>(() => {
    const puffs: CloudPuff[] = [];
    const rings: Array<{ count: number; rMin: number; rStep: number; yBase: number; scale: number }> = [
      { count: 28, rMin: 36, rStep: 11, yBase: -22.5, scale: 1.0 },
      { count: 44, rMin: 94, rStep: 14, yBase: -20.0, scale: 1.32 },
      { count: 52, rMin: 175, rStep: 18, yBase: -18.5, scale: 1.65 },
      { count: 52, rMin: 270, rStep: 24, yBase: -17.0, scale: 2.15 },
    ];
    rings.forEach((ring, rIdx) => {
      for (let i = 0; i < ring.count; i += 1) {
        const a = (i / ring.count) * Math.PI * 2 + rIdx * 0.37;
        puffs.push({
          angle: a,
          radius: ring.rMin + (i % 5) * ring.rStep,
          y: ring.yBase - (i % 4) * 3.2,
          speed: 0.0028 + (i % 5) * 0.0007,
          sx: (15.5 + (i % 4) * 4.5) * ring.scale,
          sy: (3.6 + (i % 3) * 1.1) * ring.scale,
          sz: (12.8 + (i % 3) * 3.8) * ring.scale,
          phase: i * 0.62 + rIdx * 1.3,
        });
      }
    });
    return puffs;
  }, []);

  // Layer 2: Mid-altitude drifting volumetric cloud clusters in airship flight corridors (96 puffs)
  const corridorPuffs = useMemo<CloudPuff[]>(() => {
    const puffs: CloudPuff[] = [];
    // Multi-lobe clusters floating in the vast corridor between Lobby (r=65) and 4 Islands (r=132)
    for (let c = 0; c < 22; c += 1) {
      const baseAngle = (c / 22) * Math.PI * 2 + (c % 2) * 0.14;
      const baseR = 78 + (c % 4) * 14.5;
      const baseY = -5.5 + (c % 4) * 4.2;
      const speed = 0.0048 + (c % 4) * 0.0012;
      // 3 overlapping lobes per billowing cloud cluster
      for (let lobe = 0; lobe < 3; lobe += 1) {
        const offsetA = (lobe - 1) * 0.045;
        const offsetR = (lobe - 1) * 3.8;
        puffs.push({
          angle: baseAngle + offsetA,
          radius: baseR + offsetR,
          y: baseY + (lobe === 1 ? 1.5 : -0.3),
          speed,
          sx: lobe === 1 ? 10.2 : 7.4,
          sy: lobe === 1 ? 3.5 : 2.5,
          sz: lobe === 1 ? 8.0 : 6.2,
          phase: c * 0.8 + lobe,
        });
      }
    }
    // Outer mid-altitude drifting cloud banks encircling beyond the 4 islands (r = 188..265)
    for (let i = 0; i < 30; i += 1) {
      const a = (i / 30) * Math.PI * 2 + 0.2;
      puffs.push({
        angle: a,
        radius: 192 + (i % 5) * 16,
        y: 2 + (i % 5) * 5.2,
        speed: 0.0036 + (i % 3) * 0.001,
        sx: 15.5 + (i % 4) * 3.6,
        sy: 4.2 + (i % 3) * 1.1,
        sz: 11.8 + (i % 3) * 2.8,
        phase: i * 0.9,
      });
    }
    return puffs;
  }, []);

  // Layer 3: High horizon sculpted paper-craft clouds (48 puffs)
  const skyPuffs = useMemo<CloudPuff[]>(() => {
    const puffs: CloudPuff[] = [];
    for (let i = 0; i < 48; i += 1) {
      const a = (i / 48) * Math.PI * 2;
      puffs.push({
        angle: a,
        radius: 340 + (i % 5) * 38,
        y: 38 + (i % 6) * 12,
        speed: 0.0024 + (i % 4) * 0.0008,
        sx: 22 + (i % 4) * 6.5,
        sy: 6.2 + (i % 3) * 1.8,
        sz: 16.5 + (i % 4) * 4.5,
        phase: i * 1.1,
      });
    }
    return puffs;
  }, []);

  // Instanced rain streaks spanning the expanded archipelago
  const rainDrops = useMemo(
    () =>
      Array.from({ length: 760 }, () => ({
        x: (Math.random() - 0.5) * 360,
        y: Math.random() * 96 - 14,
        z: (Math.random() - 0.5) * 360,
        speed: 30 + Math.random() * 16,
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

  const seaColor = useMemo(() => {
    const base = new THREE.Color('#F8F6F1');
    const fogTint = new THREE.Color(atmosphere.fogColor);
    return `#${base.lerp(fogTint, isRaining ? 0.65 : 0.42).getHexString()}`;
  }, [atmosphere.fogColor, isRaining]);

  const corridorColor = useMemo(() => {
    const base = new THREE.Color('#FCF9F3');
    const fogTint = new THREE.Color(atmosphere.fogColor);
    return `#${base.lerp(fogTint, isRaining ? 0.58 : 0.28).getHexString()}`;
  }, [atmosphere.fogColor, isRaining]);

  const cloudColor = useMemo(() => {
    const base = new THREE.Color('#FAF7F0');
    const skyTint = new THREE.Color(atmosphere.skyBottom);
    return `#${base.lerp(skyTint, isRaining ? 0.55 : 0.25).getHexString()}`;
  }, [atmosphere.skyBottom, isRaining]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const clampedDelta = Math.min(delta, 0.1);

    skyMaterial.uniforms.uTopColor.value.set(atmosphere.skyTop);
    skyMaterial.uniforms.uBottomColor.value.set(atmosphere.skyBottom);

    const updatePuffs = (
      mesh: THREE.InstancedMesh | null,
      list: CloudPuff[],
      bobAmp: number,
      bobFreq: number,
    ) => {
      if (!mesh) return;
      for (let i = 0; i < list.length; i += 1) {
        const p = list[i];
        const a = p.angle + t * p.speed;
        dummy.position.set(
          Math.cos(a) * p.radius,
          p.y + Math.sin(t * bobFreq + p.phase) * bobAmp,
          Math.sin(a) * p.radius,
        );
        dummy.rotation.set(0, -a, 0);
        dummy.scale.set(p.sx, p.sy, p.sz);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };

    updatePuffs(seaCloudRef.current, seaPuffs, 0.85, 0.35);
    updatePuffs(corridorCloudRef.current, corridorPuffs, 0.72, 0.48);
    updatePuffs(skyCloudRef.current, skyPuffs, 1.15, 0.3);

    if (rainRef.current && isRaining) {
      for (let i = 0; i < rainDrops.length; i += 1) {
        const d = rainDrops[i];
        d.y -= d.speed * clampedDelta;
        d.x -= 3.6 * clampedDelta;
        if (d.y < -16) {
          d.y = 82;
          d.x = (Math.random() - 0.5) * 360;
          d.z = (Math.random() - 0.5) * 360;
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
      {/* Monumental Gradient Sky Dome (r = 1650, zero clipping with camera.far = 3800) */}
      <mesh material={skyMaterial} scale={[1650, 1650, 1650]}>
        <sphereGeometry args={[1, 24, 16]} />
      </mesh>

      {/* Night Starfield */}
      {atmosphere.starOpacity > 0.03 && (
        <points geometry={starGeo}>
          <pointsMaterial
            color="#FFF7DF"
            size={3.2}
            transparent
            opacity={atmosphere.starOpacity}
            sizeAttenuation
            depthWrite={false}
          />
        </points>
      )}

      {/* Layer 1: Wide Low-Altitude Cloud Sea */}
      <instancedMesh ref={seaCloudRef} args={[undefined, undefined, seaPuffs.length]}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial
          color={seaColor}
          transparent
          opacity={isRaining ? 0.62 : 0.52}
          roughness={0.96}
          depthWrite={false}
          flatShading
        />
      </instancedMesh>

      {/* Layer 2: Mid-Altitude Billowing Corridor Cloud Clusters */}
      <instancedMesh ref={corridorCloudRef} args={[undefined, undefined, corridorPuffs.length]}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial
          color={corridorColor}
          transparent
          opacity={isRaining ? 0.68 : 0.58}
          roughness={0.94}
          depthWrite={false}
          flatShading
        />
      </instancedMesh>

      {/* Layer 3: Upper Drifting Paper-Craft Horizon Clouds */}
      <instancedMesh ref={skyCloudRef} args={[undefined, undefined, skyPuffs.length]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={cloudColor}
          transparent
          opacity={0.84}
          roughness={0.92}
          flatShading
        />
      </instancedMesh>

      {/* Soft Instanced Rainfall Streaks (Never Snow) */}
      {isRaining && (
        <instancedMesh ref={rainRef} args={[undefined, undefined, rainDrops.length]}>
          <boxGeometry args={[0.09, 2.8, 0.09]} />
          <meshBasicMaterial color="#D8EBF7" transparent opacity={0.5} />
        </instancedMesh>
      )}
    </group>
  );
}
