import { AIRSHIP_FLEET_ORDER } from './registry';
import { AirshipActor } from './AirshipActor';

interface AirshipFleetProps {
  lampStrength: number;
}

/**
 * Renders all 4 independent per-island Airships simultaneously across the archipelago.
 */
export function AirshipFleet({ lampStrength }: AirshipFleetProps) {
  return (
    <group>
      {AIRSHIP_FLEET_ORDER.map((shipId) => (
        <AirshipActor key={shipId} shipId={shipId} lampStrength={lampStrength} />
      ))}
    </group>
  );
}
