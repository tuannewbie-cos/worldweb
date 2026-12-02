import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AirshipModelProps } from './AirshipTier1';
import {
  createRamHornGeometry,
  createStabilizerFinGeometry,
  createTier3DeckGeometry,
  createTier3HullGeometry,
} from './tier3Geometry';

const TURBINE_SLOTS: Array<{ x: number; y: number; z: number; side: -1 | 1; dir: 1 | -1 }> = [
  { x: -3.45, y: 0.55, z: -0.9, side: -1, dir: 1 },
  { x: -3.55, y: 0.85, z: -2.85, side: -1, dir: -1 },
  { x: 3.45, y: 0.55, z: -0.9, side: 1, dir: -1 },
  { x: 3.55, y: 0.85, z: -2.85, side: 1, dir: 1 },
];

const BOW_RAIL_ANGLES = Array.from({ length: 13 }, (_, i) => (i / 12) * Math.PI);

/**
 * Tier 3 — Level 3 (Day 30): Chiến Hạm Sừng Cừu (Pick Me Up Reference Battleship)
 * Faithfully reproduces all 6 iconic landmarks:
 * 1) Broad rounded-bow wood/brass-filigree hull & curved railed deck with mid-deck divider
 * 2) Faceted silvery-white Ram Skull figurehead with sweeping spiral black-grey horns
 * 3) Twin horizontal brass-orb bow stabilizer wings with steel-blue blades
 * 4) 4 Heavy aft turbine engines with spinning 5-blade propellers
 * 5) Central glowing cyan latticed Energy Core tower with golden brass dome cap
 * 6) Semicircular ribbed-dome command bridge with 2 rows of warm windows, steel tail fin & aft boom
 */
export function AirshipTier3({
  lampStrength,
  propellerSpeed,
  thrustIntensity = 0.2,
}: AirshipModelProps) {
  const propRefs = useRef<Array<THREE.Group | null>>([null, null, null, null]);
  const coreMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const coreRingRef = useRef<THREE.Mesh>(null);

  const hullGeo = useMemo(() => createTier3HullGeometry(), []);
  const deckGeo = useMemo(() => createTier3DeckGeometry(), []);
  const leftHornGeo = useMemo(() => createRamHornGeometry(-1), []);
  const rightHornGeo = useMemo(() => createRamHornGeometry(1), []);
  const finGeo = useMemo(() => createStabilizerFinGeometry(), []);

  useEffect(() => {
    return () => {
      hullGeo.dispose();
      deckGeo.dispose();
      leftHornGeo.dispose();
      rightHornGeo.dispose();
      finGeo.dispose();
    };
  }, [hullGeo, deckGeo, leftHornGeo, rightHornGeo, finGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    propRefs.current.forEach((group, idx) => {
      if (!group) return;
      const dir = TURBINE_SLOTS[idx]?.dir ?? 1;
      group.rotation.z += dt * propellerSpeed * 1.25 * dir;
    });
    if (coreMatRef.current) {
      const breath = 0.82 + Math.sin(state.clock.elapsedTime * 2.4) * 0.24;
      coreMatRef.current.emissiveIntensity =
        (1.35 + lampStrength * 1.65 + thrustIntensity * 0.85) * breath;
    }
    if (coreRingRef.current) {
      coreRingRef.current.rotation.z = state.clock.elapsedTime * (1.1 + thrustIntensity * 1.5);
    }
  });

  const windowGlow = 0.38 + lampStrength * 2.3;

  return (
    <group>
      {/* 1. BROAD ROUNDED-BOW HULL, GOLD BRASS FILIGREE TRIM & PLANKED DECK */}
      <mesh geometry={hullGeo} position={[0, -0.78, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#674D36" roughness={0.8} flatShading />
      </mesh>
      {/* Lower armored iron keel belly */}
      <mesh position={[0, -1.2, -0.25]} castShadow>
        <cylinderGeometry args={[2.1, 0.75, 0.95, 10]} />
        <meshStandardMaterial color="#463E38" roughness={0.72} metalness={0.42} flatShading />
      </mesh>

      {/* Gleaming Golden-Brass Bow Armor Rim & Ornamental Scroll Trim */}
      <mesh position={[0, 0.56, 2.35]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.98, 0.16, 6, 20, Math.PI]} />
        <meshStandardMaterial color="#CFA252" roughness={0.4} metalness={0.58} flatShading />
      </mesh>
      <mesh position={[0, -0.18, 2.35]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.04, 0.14, 6, 20, Math.PI]} />
        <meshStandardMaterial color="#BA8F46" roughness={0.44} metalness={0.55} flatShading />
      </mesh>
      {/* Ornamental side brass filigree plates flanking the rounded bow */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 2.98, 0.15, 2.55]} rotation={[0, side * 0.35, 0]}>
          <mesh>
            <boxGeometry args={[0.14, 0.42, 1.85]} />
            <meshStandardMaterial color="#D6AC5C" roughness={0.38} metalness={0.6} flatShading />
          </mesh>
          <mesh position={[side * 0.08, 0.06, 0.35]}>
            <octahedronGeometry args={[0.26, 0]} />
            <meshStandardMaterial color="#E5BE6E" roughness={0.35} metalness={0.62} flatShading />
          </mesh>
        </group>
      ))}

      {/* Wide Flat Planked Wooden Deck */}
      <mesh geometry={deckGeo} position={[0, 0.85, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#B5966A" roughness={0.84} flatShading />
      </mesh>
      {/* Subtle deck plank seam accents */}
      {[-1.4, -0.7, 0, 0.7, 1.4].map((px, idx) => (
        <mesh key={idx} position={[px, 1.02, 1.55]} receiveShadow>
          <boxGeometry args={[0.04, 0.02, 5.4]} />
          <meshStandardMaterial color="#876D4B" roughness={0.9} />
        </mesh>
      ))}

      {/* Curved Wooden Balustrade Railing wrapping the Rounded Bow */}
      <mesh position={[0, 1.45, 2.35]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.62, 0.085, 5, 18, Math.PI]} />
        <meshStandardMaterial color="#7C5633" roughness={0.82} flatShading />
      </mesh>
      {BOW_RAIL_ANGLES.map((ang, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(ang) * 2.62, 1.22, 2.35 + Math.sin(ang) * 2.62]}
          castShadow
        >
          <boxGeometry args={[0.1, 0.46, 0.1]} />
          <meshStandardMaterial color="#674427" roughness={0.86} flatShading />
        </mesh>
      ))}
      {/* Side deck rails from bow arc back to mid divider */}
      {[-2.58, 2.58].map((rx, idx) => (
        <mesh key={idx} position={[rx, 1.45, 1.2]} castShadow>
          <boxGeometry args={[0.14, 0.14, 2.35]} />
          <meshStandardMaterial color="#7C5633" roughness={0.84} flatShading />
        </mesh>
      ))}

      {/* Transverse Mid-Deck Railing & Step Divider */}
      <group position={[0, 1.02, 0.15]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[5.1, 0.12, 0.14]} />
          <meshStandardMaterial color="#6D4B2D" roughness={0.84} flatShading />
        </mesh>
        {[-2.2, -1.35, -0.5, 0.5, 1.35, 2.2].map((px, idx) => (
          <mesh key={idx} position={[px, 0.2, 0]} castShadow>
            <boxGeometry args={[0.1, 0.42, 0.1]} />
            <meshStandardMaterial color="#593B22" roughness={0.88} flatShading />
          </mesh>
        ))}
      </group>

      {/* 2. RAM SKULL FIGUREHEAD WITH SPIRAL HORNS AT CENTER BOW */}
      <group position={[0, 0.45, 5.45]} rotation={[0.16, 0, 0]}>
        {/* Sculpted dark backing mount */}
        <mesh position={[0, 0.05, -0.35]} castShadow>
          <boxGeometry args={[1.15, 0.95, 0.5]} />
          <meshStandardMaterial color="#46423D" roughness={0.62} metalness={0.45} flatShading />
        </mesh>
        {/* Silvery-white angular upper cranium */}
        <mesh position={[0, 0.18, 0.15]} castShadow>
          <dodecahedronGeometry args={[0.62, 0]} />
          <meshStandardMaterial color="#DCE0E6" roughness={0.55} metalness={0.18} flatShading />
        </mesh>
        {/* Elongated tapered ram snout */}
        <mesh position={[0, -0.22, 0.78]} rotation={[Math.PI / 2 + 0.32, 0, 0]} castShadow>
          <coneGeometry args={[0.42, 1.38, 5]} />
          <meshStandardMaterial color="#D2D7DE" roughness={0.58} metalness={0.16} flatShading />
        </mesh>
        {/* Cheekbone plates & dark recessed eye sockets */}
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[side * 0.42, 0.02, 0.22]}>
              <boxGeometry args={[0.26, 0.34, 0.56]} />
              <meshStandardMaterial color="#C6CCD4" roughness={0.6} flatShading />
            </mesh>
            <mesh position={[side * 0.34, 0.06, 0.52]}>
              <octahedronGeometry args={[0.16, 0]} />
              <meshStandardMaterial color="#1E2026" roughness={0.85} flatShading />
            </mesh>
          </group>
        ))}
        {/* Giant Sweeping Spiral Dark Charcoal Ram Horns */}
        <mesh geometry={leftHornGeo} castShadow>
          <meshStandardMaterial color="#2D3036" roughness={0.58} metalness={0.35} flatShading />
        </mesh>
        <mesh geometry={rightHornGeo} castShadow>
          <meshStandardMaterial color="#2D3036" roughness={0.58} metalness={0.35} flatShading />
        </mesh>
      </group>

      {/* 3. HORIZONTAL BOW STABILIZER WINGS (BRASS ROD + ORB + STEEL-BLUE FIN) */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 2.9, 0.22, 2.75]}>
          {/* Golden brass horizontal shaft */}
          <mesh position={[side * 0.58, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.13, 0.15, 1.45, 7]} />
            <meshStandardMaterial color="#CDA050" roughness={0.42} metalness={0.58} flatShading />
          </mesh>
          {/* Large golden brass sphere/drum */}
          <mesh position={[side * 1.32, 0, 0]} castShadow>
            <sphereGeometry args={[0.56, 10, 8]} />
            <meshStandardMaterial color="#D7AC5B" roughness={0.36} metalness={0.62} flatShading />
          </mesh>
          {/* Sculpted steel-blue/silver fin rudder blade */}
          <mesh
            geometry={finGeo}
            position={[side * 1.78, 0, 0]}
            scale={[side, 1, 1]}
            castShadow
          >
            <meshStandardMaterial color="#9BB4C7" roughness={0.48} metalness={0.38} flatShading />
          </mesh>
        </group>
      ))}

      {/* 4. FOUR HEAVY AFT TURBINE ENGINES (2 PORT, 2 STARBOARD) */}
      {TURBINE_SLOTS.map((slot, idx) => (
        <group key={idx} position={[slot.x, slot.y, slot.z]}>
          {/* Heavy diagonal hull mounting struts */}
          <mesh position={[-slot.side * 0.72, -0.1, 0.1]} castShadow>
            <boxGeometry args={[1.35, 0.34, 0.58]} />
            <meshStandardMaterial color="#4D4740" roughness={0.62} metalness={0.5} flatShading />
          </mesh>
          {/* Tapered cylindrical dark bronze-iron turbine body */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.76, 0.56, 2.25, 10]} />
            <meshStandardMaterial color="#46433E" roughness={0.54} metalness={0.56} flatShading />
          </mesh>
          {/* Mechanical brass clamping rings */}
          {[-0.65, 0.05, 0.75].map((bz, rIdx) => (
            <mesh key={rIdx} position={[0, 0, bz]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.78 - rIdx * 0.05, 0.78 - rIdx * 0.05, 0.16, 10]} />
              <meshStandardMaterial color="#C89B4E" roughness={0.42} metalness={0.6} flatShading />
            </mesh>
          ))}
          {/* Front dark turbine intake cone */}
          <mesh position={[0, 0, 1.15]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.42, 0.58, 0.25, 8]} />
            <meshStandardMaterial color="#2C2B29" roughness={0.7} metalness={0.45} />
          </mesh>
          {/* Spinning 5-blade rear heavy propeller */}
          <group
            ref={(el) => {
              propRefs.current[idx] = el;
            }}
            position={[0, 0, -1.26]}
          >
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.18, 0.18, 0.28, 6]} />
              <meshStandardMaterial color="#C89B4E" roughness={0.4} metalness={0.6} />
            </mesh>
            {[0, 1, 2, 3, 4].map((bIdx) => {
              const ang = (bIdx / 5) * Math.PI * 2;
              return (
                <group key={bIdx} rotation={[0, 0, ang]}>
                  <mesh position={[0, 0.62, 0]} rotation={[0, 0.28, 0]} castShadow>
                    <boxGeometry args={[0.24, 1.05, 0.06]} />
                    <meshStandardMaterial
                      color="#6E7780"
                      roughness={0.46}
                      metalness={0.52}
                      flatShading
                    />
                  </mesh>
                </group>
              );
            })}
          </group>
          {/* Reactive Luminous Cyan-Aqua Heavy Turbine Exhaust Plume */}
          <mesh
            position={[0, 0, -1.52 - thrustIntensity * 0.65]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[1, 0.45 + thrustIntensity * 1.4, 1]}
          >
            <coneGeometry args={[0.52, 1.75, 8]} />
            <meshStandardMaterial
              color="#B6FAFF"
              emissive="#2CE6FF"
              emissiveIntensity={0.95 + thrustIntensity * 2.8}
              transparent
              opacity={Math.min(0.92, 0.22 + thrustIntensity * 0.62)}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      {/* 5. CENTRAL ENERGY CORE TOWER (GLOWING CYAN LATTICE + GOLDEN BRASS DOME CAP) */}
      <group position={[0, 1.0, -1.05]}>
        {/* Stepped dark-iron base pedestal */}
        <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.98, 1.15, 0.7, 10]} />
          <meshStandardMaterial color="#4A4742" roughness={0.58} metalness={0.52} flatShading />
        </mesh>
        {/* Glowing Cyan/Aqua Core Cylinder */}
        <mesh position={[0, 1.25, 0]}>
          <cylinderGeometry args={[0.72, 0.72, 1.12, 10]} />
          <meshStandardMaterial
            ref={coreMatRef}
            color="#A8FBFF"
            emissive="#2CE6FF"
            emissiveIntensity={1.6}
            roughness={0.2}
            flatShading
          />
        </mesh>
        {/* Dark metallic lattice grid cage surrounding the glowing cyan glass */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.75, 1.25, Math.sin(a) * 0.75]}>
              <boxGeometry args={[0.08, 1.15, 0.08]} />
              <meshStandardMaterial color="#363532" roughness={0.6} metalness={0.5} />
            </mesh>
          );
        })}
        {[1.0, 1.48].map((hy, idx) => (
          <mesh key={idx} position={[0, hy, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.76, 0.045, 5, 12]} />
            <meshStandardMaterial color="#363532" roughness={0.6} metalness={0.5} />
          </mesh>
        ))}
        {/* Large gleaming golden-brass upper cylinder + rounded dome cap */}
        <mesh position={[0, 2.38, 0]} castShadow>
          <cylinderGeometry args={[0.78, 0.84, 1.18, 12]} />
          <meshStandardMaterial color="#CFA252" roughness={0.38} metalness={0.6} flatShading />
        </mesh>
        <mesh position={[0, 2.98, 0]} castShadow>
          <sphereGeometry args={[0.78, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#DFB664" roughness={0.34} metalness={0.64} flatShading />
        </mesh>
        <mesh position={[0, 3.84, 0]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial color="#E6C274" roughness={0.32} metalness={0.66} />
        </mesh>
        {/* Rotating Glowing Cyan Energy Core Halo */}
        <mesh ref={coreRingRef} position={[0, 1.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.18, 0.06, 6, 20]} />
          <meshStandardMaterial
            color="#B8FBFF"
            emissive="#2CE6FF"
            emissiveIntensity={1.2 + thrustIntensity * 1.6}
            transparent
            opacity={0.82}
          />
        </mesh>
      </group>

      {/* 6. SEMICIRCULAR DOMED COMMAND BRIDGE AT STERN (2 WINDOW TIERS + RADIAL RIBS) */}
      <group position={[0, 1.0, -3.25]}>
        {/* 2-Tier Command Fortress Wall */}
        <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.55, 2.1, 2.25]} />
          <meshStandardMaterial color="#585249" roughness={0.68} metalness={0.42} flatShading />
        </mesh>
        {/* Horizontal brass molding dividing window tiers */}
        <mesh position={[0, 1.05, 1.15]}>
          <boxGeometry args={[4.68, 0.14, 0.14]} />
          <meshStandardMaterial color="#C89B4E" roughness={0.44} metalness={0.56} />
        </mesh>

        {/* 2 Tiers of Small Arched Warm Glowing Bridge Windows */}
        {[-1.55, -0.85, 0.85, 1.55].map((wx, idx) => (
          <group key={idx}>
            <mesh position={[wx, 0.56, 1.16]}>
              <boxGeometry args={[0.34, 0.44, 0.06]} />
              <meshStandardMaterial
                color="#FFF2CC"
                emissive="#FFB44A"
                emissiveIntensity={windowGlow}
                roughness={0.4}
              />
            </mesh>
            <mesh position={[wx, 1.52, 1.16]}>
              <boxGeometry args={[0.34, 0.48, 0.06]} />
              <meshStandardMaterial
                color="#FFF2CC"
                emissive="#FFB44A"
                emissiveIntensity={windowGlow}
                roughness={0.4}
              />
            </mesh>
          </group>
        ))}

        {/* Iconic Semicircular Arched Bridge Dome with Radial Metallic Ribs */}
        <mesh position={[0, 2.08, -0.05]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[2.32, 2.32, 2.35, 14, 1, false, -Math.PI / 2, Math.PI]} />
          <meshStandardMaterial color="#5D5950" roughness={0.6} metalness={0.46} flatShading />
        </mesh>
        {/* Front & back golden-brass semicircular dome arch trims */}
        {[-1.12, 1.12].map((dz, idx) => (
          <mesh key={idx} position={[0, 2.08, dz]}>
            <torusGeometry args={[2.34, 0.11, 5, 16, Math.PI]} />
            <meshStandardMaterial color="#C89B4E" roughness={0.42} metalness={0.58} flatShading />
          </mesh>
        ))}
        {/* Radial metal ribs fanning across the front arch face */}
        {[-0.95, -0.48, 0, 0.48, 0.95].map((ang, idx) => (
          <mesh
            key={idx}
            position={[Math.sin(ang) * 1.15, 2.08 + Math.cos(ang) * 1.15, 1.14]}
            rotation={[0, 0, -ang]}
          >
            <boxGeometry args={[0.1, 2.3, 0.08]} />
            <meshStandardMaterial color="#B88E49" roughness={0.45} metalness={0.55} />
          </mesh>
        ))}

        {/* Steel-Blue Vertical Tail Fin seated snugly into Upper-Left Stern Dome */}
        <mesh position={[-1.92, 2.72, -0.42]} rotation={[-0.22, 0, 0.28]} castShadow>
          <boxGeometry args={[0.14, 1.95, 1.15]} />
          <meshStandardMaterial color="#7B97AC" roughness={0.5} metalness={0.4} flatShading />
        </mesh>

        {/* Angled Long Brass/Iron Spear Mast jutting backward-right */}
        <mesh position={[2.6, 1.95, -1.25]} rotation={[-0.45, -0.32, -0.78]} castShadow>
          <coneGeometry args={[0.14, 3.6, 5]} />
          <meshStandardMaterial color="#C49A52" roughness={0.44} metalness={0.58} flatShading />
        </mesh>
      </group>
    </group>
  );
}
