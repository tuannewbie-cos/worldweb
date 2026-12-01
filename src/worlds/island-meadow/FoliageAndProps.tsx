import { useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useWorldStore } from '@/store/useWorldStore';

interface FallingLeaf {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  age: number;
  maxAge: number;
}

interface BlossomTreeProps {
  position: [number, number, number];
  scale?: number;
  variant: 'sakura' | 'maple';
}

function BlossomTree({ position, scale = 1, variant }: BlossomTreeProps) {
  const treeRef = useRef<THREE.Group>(null);
  const petalsRef = useRef<THREE.Group>(null);
  const shakeRef = useRef(0);
  const [hovered, setHovered] = useState(false);
  const showToast = useWorldStore((s) => s.showToast);

  const primaryColor = variant === 'sakura' ? '#F3B4C2' : '#E89259';
  const secondaryColor = variant === 'sakura' ? '#F8CED8' : '#F1AF6B';
  const accentColor = variant === 'sakura' ? '#E99DB0' : '#D97B48';

  const leavesRef = useRef<FallingLeaf[]>(
    Array.from({ length: 14 }, () => ({
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      rx: 0,
      ry: 0,
      age: 99,
      maxAge: 2.4,
    })),
  );

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    shakeRef.current = 1;
    leavesRef.current.forEach((leaf, idx) => {
      const angle = (idx / 14) * Math.PI * 2 + Math.random() * 0.4;
      const radius = 0.25 + Math.random() * 0.75;
      leaf.x = Math.cos(angle) * radius;
      leaf.y = 1.45 + Math.random() * 0.7;
      leaf.z = Math.sin(angle) * radius;
      leaf.vx = Math.cos(angle) * (0.28 + Math.random() * 0.25);
      leaf.vy = -(0.45 + Math.random() * 0.35);
      leaf.vz = Math.sin(angle) * (0.28 + Math.random() * 0.25);
      leaf.rx = Math.random() * Math.PI;
      leaf.ry = Math.random() * Math.PI;
      leaf.age = -idx * 0.04;
      leaf.maxAge = 2.0 + Math.random() * 0.9;
    });

    showToast(
      variant === 'sakura' ? 'Hoa anh đào khẽ rung' : 'Lá phong bay trong gió',
      variant === 'sakura'
        ? 'Vài cánh hoa hồng phấn rơi nhẹ xuống thảm cỏ.'
        : 'Những chiếc lá phong cam ấm chao nghiêng rồi hạ cánh.',
    );
  };

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (treeRef.current) {
      if (shakeRef.current > 0) {
        shakeRef.current = Math.max(0, shakeRef.current - delta * 1.9);
      }
      const sway = Math.sin(t * 1.15 + position[0]) * 0.02;
      const shake = Math.sin(t * 24) * shakeRef.current * 0.12;
      treeRef.current.rotation.z = sway + shake;
      treeRef.current.rotation.x = Math.cos(t * 0.9 + position[2]) * 0.015 + shake * 0.4;
    }

    if (petalsRef.current) {
      leavesRef.current.forEach((leaf, idx) => {
        const mesh = petalsRef.current?.children[idx] as THREE.Mesh | undefined;
        if (!mesh) return;
        leaf.age += delta;
        if (leaf.age < 0 || leaf.age > leaf.maxAge) {
          mesh.visible = false;
          return;
        }
        mesh.visible = true;
        const p = leaf.age / leaf.maxAge;
        mesh.position.set(
          leaf.x + leaf.vx * leaf.age + Math.sin(t * 3.5 + idx) * 0.14,
          Math.max(0.05, leaf.y + leaf.vy * leaf.age),
          leaf.z + leaf.vz * leaf.age + Math.cos(t * 3.1 + idx) * 0.12,
        );
        mesh.rotation.set(leaf.rx + leaf.age * 2.5, leaf.ry + leaf.age * 3.1, p * 4);
        const fade = p > 0.72 ? (1 - p) / 0.28 : 1;
        mesh.scale.setScalar(0.08 * Math.max(0.01, fade));
      });
    }
  });

  return (
    <group position={position} scale={scale}>
      <group
        ref={treeRef}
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
        {/* Warm tapered trunk */}
        <mesh castShadow receiveShadow position={[0, 0.56, 0]} rotation={[0.04, 0, -0.05]}>
          <cylinderGeometry args={[0.1, 0.18, 1.15, 6]} />
          <meshStandardMaterial color="#7B563E" roughness={0.9} flatShading />
        </mesh>
        {/* Branch stub */}
        <mesh castShadow position={[0.24, 0.95, 0.08]} rotation={[0.1, 0, -0.58]}>
          <cylinderGeometry args={[0.05, 0.08, 0.52, 5]} />
          <meshStandardMaterial color="#7B563E" roughness={0.9} flatShading />
        </mesh>

        {/* Multi-faceted paper-craft canopy clusters */}
        <mesh castShadow receiveShadow position={[0, 1.56, 0]} scale={hovered ? 1.04 : 1}>
          <icosahedronGeometry args={[0.76, 0]} />
          <meshStandardMaterial color={primaryColor} roughness={0.82} flatShading />
        </mesh>
        <mesh castShadow receiveShadow position={[0.52, 1.38, 0.22]}>
          <icosahedronGeometry args={[0.5, 0]} />
          <meshStandardMaterial color={secondaryColor} roughness={0.82} flatShading />
        </mesh>
        <mesh castShadow receiveShadow position={[-0.48, 1.35, -0.24]}>
          <icosahedronGeometry args={[0.54, 0]} />
          <meshStandardMaterial color={accentColor} roughness={0.84} flatShading />
        </mesh>
        <mesh castShadow receiveShadow position={[0.05, 1.98, -0.14]}>
          <icosahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color={secondaryColor} roughness={0.82} flatShading />
        </mesh>
      </group>

      {/* Falling petals / leaves */}
      <group ref={petalsRef}>
        {leavesRef.current.map((_, idx) => (
          <mesh key={idx} visible={false}>
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? primaryColor : secondaryColor}
              roughness={0.7}
              flatShading
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

interface PineTreeProps {
  position: [number, number, number];
  scale?: number;
}

function PineTree({ position, scale = 1 }: PineTreeProps) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow receiveShadow position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.09, 0.14, 0.72, 5]} />
        <meshStandardMaterial color="#6A4B37" roughness={0.92} flatShading />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.98, 0]}>
        <coneGeometry args={[0.72, 1.15, 6]} />
        <meshStandardMaterial color="#467554" roughness={0.86} flatShading />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 1.56, 0]}>
        <coneGeometry args={[0.56, 0.98, 6]} />
        <meshStandardMaterial color="#558763" roughness={0.86} flatShading />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 2.08, 0]}>
        <coneGeometry args={[0.36, 0.74, 6]} />
        <meshStandardMaterial color="#679B74" roughness={0.84} flatShading />
      </mesh>
    </group>
  );
}

function FlowerCluster({
  position,
  flowerColor,
}: {
  position: [number, number, number];
  flowerColor: string;
}) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 0.12, 0]}>
        <dodecahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial color="#6E9A62" roughness={0.88} flatShading />
      </mesh>
      <mesh position={[0.1, 0.28, 0.08]}>
        <octahedronGeometry args={[0.075, 0]} />
        <meshStandardMaterial color={flowerColor} roughness={0.75} flatShading />
      </mesh>
      <mesh position={[-0.1, 0.26, -0.06]}>
        <octahedronGeometry args={[0.065, 0]} />
        <meshStandardMaterial color="#FFF4CC" roughness={0.75} flatShading />
      </mesh>
      <mesh position={[0.02, 0.31, -0.1]}>
        <octahedronGeometry args={[0.06, 0]} />
        <meshStandardMaterial color={flowerColor} roughness={0.75} flatShading />
      </mesh>
    </group>
  );
}

export function FoliageAndProps() {
  return (
    <group>
      {/* Cherry Blossom (Sakura) Trees — Clickable! */}
      <BlossomTree position={[-4.35, 0.96, -0.45]} scale={1.15} variant="sakura" />
      <BlossomTree position={[-1.75, 0.72, 3.25]} scale={0.96} variant="sakura" />
      <BlossomTree position={[-0.55, 0.95, -4.15]} scale={0.9} variant="sakura" />

      {/* Warm Autumn Maple Trees — Clickable! */}
      <BlossomTree position={[2.25, 0.85, -3.55]} scale={1.06} variant="maple" />
      <BlossomTree position={[-4.25, 0.72, 2.25]} scale={0.92} variant="maple" />

      {/* Deep Green Pine Trees */}
      <PineTree position={[3.65, 0.84, -3.75]} scale={1.15} />
      <PineTree position={[4.55, 0.72, -2.95]} scale={0.9} />
      <PineTree position={[-3.95, 0.94, -3.25]} scale={1.08} />
      <PineTree position={[4.25, 0.72, 2.75]} scale={0.95} />
      <PineTree position={[-2.9, 0.72, 4.15]} scale={0.82} />

      {/* Flower Bushes */}
      <FlowerCluster position={[-0.8, 0.73, 2.2]} flowerColor="#F3A7BE" />
      <FlowerCluster position={[1.9, 0.73, 2.75]} flowerColor="#F7D57E" />
      <FlowerCluster position={[4.65, 0.73, 0.55]} flowerColor="#C5A9E5" />
      <FlowerCluster position={[-3.35, 0.73, 1.35]} flowerColor="#F4B28B" />
      <FlowerCluster position={[1.45, 0.73, -1.65]} flowerColor="#F3A7BE" />
      <FlowerCluster position={[2.65, 0.73, 1.95]} flowerColor="#F7D57E" />
      <FlowerCluster position={[-1.05, 0.96, -2.95]} flowerColor="#C5A9E5" />

      {/* Decorative low-poly meadow boulders */}
      {[
        { pos: [-5.1, 0.84, 0.95] as [number, number, number], s: [0.55, 0.36, 0.48] as [number, number, number] },
        { pos: [4.95, 0.82, -0.1] as [number, number, number], s: [0.46, 0.32, 0.42] as [number, number, number] },
        { pos: [1.65, 0.84, -4.35] as [number, number, number], s: [0.62, 0.42, 0.5] as [number, number, number] },
        { pos: [-0.25, 0.82, 4.85] as [number, number, number], s: [0.44, 0.3, 0.38] as [number, number, number] },
      ].map((rock, idx) => (
        <mesh key={idx} position={rock.pos} scale={rock.s} castShadow receiveShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#B5ACA0" roughness={0.94} flatShading />
        </mesh>
      ))}
    </group>
  );
}
