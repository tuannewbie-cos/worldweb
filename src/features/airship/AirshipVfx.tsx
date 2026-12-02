import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AirshipId, AirshipTierId } from './types';
import { airshipLiveRegistry } from './airshipRuntime';

interface AirshipVfxProps {
  shipId: AirshipId;
  tier: AirshipTierId;
  isFlying: boolean;
  speedMultiplier: number;
  accentColor: string;
}

interface ParticleState {
  age: number;
  maxAge: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  baseScale: number;
}

const WAKE_COUNT = 26;
const SPARK_COUNT = 18;

/**
 * Instanced world-space flight trail & cloud wake + glowing energy sparks
 * emitted cleanly behind an Airship while cruising through the ocean of clouds.
 * Zero per-frame allocations for rock-solid FPS across all 4 simultaneous airships.
 */
export function AirshipVfx({
  shipId,
  tier,
  isFlying,
  speedMultiplier,
  accentColor,
}: AirshipVfxProps) {
  const wakeMeshRef = useRef<THREE.InstancedMesh>(null);
  const sparkMeshRef = useRef<THREE.InstancedMesh>(null);

  const wakeGeo = useMemo(() => new THREE.IcosahedronGeometry(0.65, 0), []);
  const sparkGeo = useMemo(() => new THREE.OctahedronGeometry(0.22, 0), []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const sternOffsetTmp = useMemo(() => new THREE.Vector3(), []);
  const spawnCursorRef = useRef(0);
  const sparkCursorRef = useRef(0);
  const emitAccumRef = useRef(0);

  const wakeParticles = useMemo<ParticleState[]>(
    () =>
      Array.from({ length: WAKE_COUNT }, () => ({
        age: 99,
        maxAge: 1.5,
        pos: new THREE.Vector3(0, -999, 0),
        vel: new THREE.Vector3(),
        baseScale: 1,
      })),
    [],
  );

  const sparkParticles = useMemo<ParticleState[]>(
    () =>
      Array.from({ length: SPARK_COUNT }, () => ({
        age: 99,
        maxAge: 1.0,
        pos: new THREE.Vector3(0, -999, 0),
        vel: new THREE.Vector3(),
        baseScale: 1,
      })),
    [],
  );

  useEffect(() => {
    return () => {
      wakeGeo.dispose();
      sparkGeo.dispose();
    };
  }, [wakeGeo, sparkGeo]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.08);
    const live = airshipLiveRegistry[shipId];
    const sternDist = tier === 3 ? 5.2 : tier === 2 ? 3.5 : 2.3;
    const spreadX = tier === 3 ? 3.2 : tier === 2 ? 2.1 : 1.2;

    if (isFlying && live.initialized) {
      const emitInterval = Math.max(0.025, 0.08 / Math.sqrt(Math.max(0.4, speedMultiplier)));
      emitAccumRef.current += dt;

      while (emitAccumRef.current >= emitInterval) {
        emitAccumRef.current -= emitInterval;

        const sinH = Math.sin(live.headingY);
        const cosH = Math.cos(live.headingY);
        const sideJitter = (Math.random() - 0.5) * 2 * spreadX;

        sternOffsetTmp.set(
          -sinH * sternDist + cosH * sideJitter,
          (Math.random() - 0.4) * 0.7,
          -cosH * sternDist - sinH * sideJitter,
        );

        // Emit soft cloud-wake puff
        const w = wakeParticles[spawnCursorRef.current];
        spawnCursorRef.current = (spawnCursorRef.current + 1) % WAKE_COUNT;
        w.age = 0;
        w.maxAge = 1.25 + Math.random() * 0.65;
        w.pos.copy(live.position).add(sternOffsetTmp);
        w.vel.set(
          -sinH * 2.2 + (Math.random() - 0.5) * 0.9,
          0.35 + Math.random() * 0.5,
          -cosH * 2.2 + (Math.random() - 0.5) * 0.9,
        );
        w.baseScale = (tier === 3 ? 1.55 : tier === 2 ? 1.1 : 0.78) * (0.8 + Math.random() * 0.45);

        // Emit glowing crystal spark
        const s = sparkParticles[sparkCursorRef.current];
        sparkCursorRef.current = (sparkCursorRef.current + 1) % SPARK_COUNT;
        s.age = 0;
        s.maxAge = 0.85 + Math.random() * 0.5;
        s.pos.copy(live.position).add(sternOffsetTmp);
        s.vel.set(
          -sinH * 4.2 + (Math.random() - 0.5) * 2.1,
          (Math.random() - 0.3) * 1.4,
          -cosH * 4.2 + (Math.random() - 0.5) * 2.1,
        );
        s.baseScale = (tier === 3 ? 1.3 : 0.95) * (0.7 + Math.random() * 0.5);
      }
    }

    if (wakeMeshRef.current) {
      for (let i = 0; i < WAKE_COUNT; i += 1) {
        const p = wakeParticles[i];
        p.age += dt;
        if (p.age >= p.maxAge) {
          dummy.position.set(0, -999, 0);
          dummy.scale.setScalar(0.001);
        } else {
          p.pos.addScaledVector(p.vel, dt);
          const progress = p.age / p.maxAge;
          const fade = Math.sin(progress * Math.PI);
          const scale = p.baseScale * (0.55 + progress * 1.2) * Math.max(0.05, fade);
          dummy.position.copy(p.pos);
          dummy.rotation.set(progress * 1.4, progress * 1.1, 0);
          dummy.scale.set(scale * 1.25, scale * 0.72, scale * 1.25);
        }
        dummy.updateMatrix();
        wakeMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      wakeMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (sparkMeshRef.current) {
      for (let i = 0; i < SPARK_COUNT; i += 1) {
        const p = sparkParticles[i];
        p.age += dt;
        if (p.age >= p.maxAge) {
          dummy.position.set(0, -999, 0);
          dummy.scale.setScalar(0.001);
        } else {
          p.pos.addScaledVector(p.vel, dt);
          const progress = p.age / p.maxAge;
          const scale = p.baseScale * (1 - progress);
          dummy.position.copy(p.pos);
          dummy.rotation.set(progress * 4, progress * 5, 0);
          dummy.scale.setScalar(Math.max(0.001, scale));
        }
        dummy.updateMatrix();
        sparkMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      sparkMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const sparkEmissive = tier === 1 ? '#FFBF4C' : tier === 2 ? '#5EEBFF' : accentColor;

  return (
    <group>
      {/* Translucent White Cloud-Wake Puffs */}
      <instancedMesh
        ref={wakeMeshRef}
        args={[wakeGeo, undefined, WAKE_COUNT]}
        frustumCulled={false}
      >
        <meshStandardMaterial
          color="#FBF8F2"
          transparent
          opacity={0.55}
          roughness={0.95}
          depthWrite={false}
          flatShading
        />
      </instancedMesh>

      {/* Luminous Energy Trail Sparks */}
      <instancedMesh
        ref={sparkMeshRef}
        args={[sparkGeo, undefined, SPARK_COUNT]}
        frustumCulled={false}
      >
        <meshStandardMaterial
          color="#FFF8DF"
          emissive={sparkEmissive}
          emissiveIntensity={2.1}
          transparent
          opacity={0.85}
          depthWrite={false}
          flatShading
        />
      </instancedMesh>
    </group>
  );
}
