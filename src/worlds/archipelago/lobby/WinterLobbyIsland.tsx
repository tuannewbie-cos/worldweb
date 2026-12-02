import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { LobbyRingAndWater } from './LobbyRingAndWater';
import { PickMeUpLobbyBuildings } from './PickMeUpLobbyBuildings';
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
    lobbyRef.current.position.y = Math.sin(t * 0.34) * 0.28;
  });

  return (
    <group ref={lobbyRef}>
      <LobbyRingAndWater lampStrength={lampStrength} />
      <PickMeUpLobbyBuildings lampStrength={lampStrength} />
      <LobbyArchitecture lampStrength={lampStrength} />
      <LobbyChristmasTrees lampStrength={lampStrength} />
      <LobbyCreatures lampStrength={lampStrength} />
    </group>
  );
}
