import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

export interface InstanceTransform {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number] | number;
  color?: string;
}

interface InstancedPropGroupProps {
  geometry: THREE.BufferGeometry;
  items: InstanceTransform[];
  color?: string;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
  transparent?: boolean;
  opacity?: number;
}

/**
 * Lightweight InstancedMesh wrapper that automatically applies transforms & optional
 * per-instance colors, and disposes the provided geometry cleanly on unmount.
 */
export function InstancedPropGroup({
  geometry,
  items,
  color = '#FFFFFF',
  roughness = 0.86,
  metalness = 0.0,
  emissive = '#000000',
  emissiveIntensity = 0,
  castShadow = true,
  receiveShadow = true,
  transparent = false,
  opacity = 1,
}: InstancedPropGroupProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const hasPerInstanceColor = useMemo(() => items.some((i) => i.color !== undefined), [items]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const c = new THREE.Color();

    items.forEach((item, idx) => {
      dummy.position.set(...item.position);
      if (item.rotation) {
        dummy.rotation.set(...item.rotation);
      } else {
        dummy.rotation.set(0, 0, 0);
      }
      if (typeof item.scale === 'number') {
        dummy.scale.setScalar(item.scale);
      } else if (item.scale) {
        dummy.scale.set(...item.scale);
      } else {
        dummy.scale.set(1, 1, 1);
      }
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);

      if (hasPerInstanceColor) {
        c.set(item.color ?? color);
        mesh.setColorAt(idx, c);
      }
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [items, color, hasPerInstanceColor]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  if (items.length === 0) return null;

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, undefined, items.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      <meshStandardMaterial
        color={hasPerInstanceColor ? '#FFFFFF' : color}
        roughness={roughness}
        metalness={metalness}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        transparent={transparent}
        opacity={opacity}
        flatShading
      />
    </instancedMesh>
  );
}
