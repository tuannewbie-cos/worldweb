import { useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { PetSlot } from './types';
import { usePetStore } from './usePetStore';
import { useWorldStore } from '@/store/useWorldStore';

interface PetPlotProps {
  slot: PetSlot;
}

export function PetPlot({ slot }: PetPlotProps) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef(0);
  const [hovered, setHovered] = useState(false);

  const selectedSlotId = usePetStore((s) => s.selectedSlotId);
  const selectSlot = usePetStore((s) => s.selectSlot);
  const showToast = useWorldStore((s) => s.showToast);

  const isSelected = selectedSlotId === slot.id;

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (pulseRef.current > 0) {
      pulseRef.current = Math.max(0, pulseRef.current - delta * 3.2);
    }
    const bounce = Math.sin(pulseRef.current * Math.PI) * 0.14;
    const hoverScale = hovered ? 1.05 : 1.0;
    const targetScale = hoverScale + bounce;
    groupRef.current.scale.lerp(
      new THREE.Vector3(targetScale, 1 + bounce * 0.6, targetScale),
      Math.min(1, delta * 12),
    );
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    pulseRef.current = 1;
    selectSlot(slot.id);
    showToast('Khu vực trồng Pet — Sắp ra mắt', `${slot.label} · Dự kiến mở ở Phase 3`);
  };

  return (
    <group
      ref={groupRef}
      position={slot.position}
      rotation={[0, slot.rotationY, 0]}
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
      {/* Timber planter frame */}
      <mesh castShadow receiveShadow position={[0, 0.06, 0]}>
        <boxGeometry args={[0.88, 0.14, 0.88]} />
        <meshStandardMaterial
          color={hovered || isSelected ? '#C99563' : '#AC7D52'}
          roughness={0.85}
          flatShading
        />
      </mesh>

      {/* Rich loamy soil bed */}
      <mesh receiveShadow position={[0, 0.12, 0]}>
        <boxGeometry args={[0.74, 0.08, 0.74]} />
        <meshStandardMaterial color="#6D4F39" roughness={0.95} flatShading />
      </mesh>

      {/* Subtle soil ridges */}
      <mesh receiveShadow position={[0, 0.165, -0.16]}>
        <boxGeometry args={[0.62, 0.04, 0.12]} />
        <meshStandardMaterial color="#5E4330" roughness={0.95} flatShading />
      </mesh>
      <mesh receiveShadow position={[0, 0.165, 0.02]}>
        <boxGeometry args={[0.62, 0.04, 0.12]} />
        <meshStandardMaterial color="#5E4330" roughness={0.95} flatShading />
      </mesh>
      <mesh receiveShadow position={[0, 0.165, 0.2]}>
        <boxGeometry args={[0.62, 0.04, 0.12]} />
        <meshStandardMaterial color="#5E4330" roughness={0.95} flatShading />
      </mesh>

      {/* Tiny wooden marker peg */}
      <mesh castShadow position={[0.36, 0.2, -0.34]} rotation={[0, 0.2, 0.06]}>
        <cylinderGeometry args={[0.025, 0.03, 0.34, 5]} />
        <meshStandardMaterial color="#8A613E" roughness={0.85} flatShading />
      </mesh>
      <mesh castShadow position={[0.37, 0.32, -0.34]} rotation={[0, 0.2, 0.06]}>
        <boxGeometry args={[0.2, 0.11, 0.03]} />
        <meshStandardMaterial color="#F2E7D3" roughness={0.8} flatShading />
      </mesh>

      {/* Soft highlight ring on hover or select */}
      {(hovered || isSelected) && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
          <ringGeometry args={[0.56, 0.66, 4]} />
          <meshBasicMaterial color="#F7E8C3" transparent opacity={0.75} />
        </mesh>
      )}

      {hovered && (
        <Html position={[0, 0.72, 0]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-full border border-[#DFD5C0] bg-[#F7F3E9]/95 px-3 py-1 text-[11px] font-medium text-[#3E3125] shadow-md">
            Khu vực trồng Pet · Sắp ra mắt
          </div>
        </Html>
      )}
    </group>
  );
}
