import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { LobbyRingAndWater } from './LobbyRingAndWater';
import { LobbyArchitecture } from './LobbyArchitecture';
import { LobbyChristmasTrees } from './LobbyChristmasTrees';
import { LobbyCreatures } from './LobbyCreatures';

interface WinterLobbyIslandProps {
  lampStrength: number;
}

export function WinterLobbyIsland({ lampStrength }: WinterLobbyIslandProps) {
  const lobbyRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!lobbyRef.current) return;
    const t = state.clock.elapsedTime;
    // Calm, steady floating breath for the grand central hub
    lobbyRef.current.position.y = Math.sin(t * 0.42) * 0.12;
  });

  return (
    <group ref={lobbyRef}>
      <LobbyRingAndWater lampStrength={lampStrength} />
      <LobbyArchitecture lampStrength={lampStrength} />
      <LobbyChristmasTrees lampStrength={lampStrength} />
      <LobbyCreatures lampStrength={lampStrength} />
    </group>
  );
}
