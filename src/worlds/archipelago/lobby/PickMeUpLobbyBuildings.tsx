import { useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type * as THREE from 'three';
import { useWorldStore } from '@/store/useWorldStore';

interface PickMeUpLobbyBuildingsProps {
  lampStrength: number;
}

/**
 * Hero Pick Me Up Central Lobby Landmarks on the 2x Plaza:
 * 1) Central Master Spire / Citadel (Đại Sảnh Chủ Nhân)
 * 2) Interactive 3D Guild Shop Building (click opens Shop Modal)
 * 3) Interactive 3D Hero Hall (Đại Sảnh Anh Hùng) with glowing runes & energy beam (click opens Hero Hall)
 * 4) Quest Notice Board facing the front avenue
 */
export function PickMeUpLobbyBuildings({ lampStrength }: PickMeUpLobbyBuildingsProps) {
  const [shopHovered, setShopHovered] = useState(false);
  const [heroHallHovered, setHeroHallHovered] = useState(false);
  const [citadelHovered, setCitadelHovered] = useState(false);

  const citadelRingRef = useRef<THREE.Mesh>(null);
  const citadelCrystalRef = useRef<THREE.Mesh>(null);
  const shopEmblemRef = useRef<THREE.Group>(null);
  const hallOuterRuneRef = useRef<THREE.Mesh>(null);
  const hallInnerRuneRef = useRef<THREE.Mesh>(null);
  const hallPrismRef = useRef<THREE.Mesh>(null);

  const showToast = useWorldStore((s) => s.showToast);
  const setShopModalOpen = useWorldStore((s) => s.setShopModalOpen);
  const setHeroHallModalOpen = useWorldStore((s) => s.setHeroHallModalOpen);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (citadelRingRef.current) citadelRingRef.current.rotation.z = t * 0.45;
    if (citadelCrystalRef.current) {
      citadelCrystalRef.current.rotation.y = t * 0.85;
      citadelCrystalRef.current.position.y = 20.6 + Math.sin(t * 1.6) * 0.35;
    }
    if (shopEmblemRef.current) {
      shopEmblemRef.current.rotation.y = t * 1.1;
      shopEmblemRef.current.position.y = 6.9 + Math.sin(t * 2.0) * 0.22;
    }
    if (hallOuterRuneRef.current) hallOuterRuneRef.current.rotation.z = t * 0.55;
    if (hallInnerRuneRef.current) hallInnerRuneRef.current.rotation.z = -t * 0.9;
    if (hallPrismRef.current) {
      hallPrismRef.current.rotation.y = t * 1.25;
      hallPrismRef.current.rotation.x = Math.sin(t * 0.9) * 0.2;
      hallPrismRef.current.position.y = 4.2 + Math.sin(t * 1.9) * 0.32;
    }
  });

  const windowGlow = 0.35 + lampStrength * 2.25;
  const hallGlow = 1.05 + lampStrength * 2.5 + (heroHallHovered ? 0.85 : 0);
  const shopGlow = 0.65 + lampStrength * 2.2 + (shopHovered ? 0.6 : 0);

  return (
    <group>
      {/* 1. MASTER SPIRE / CENTRAL CITADEL (ĐẠI SẢNH CHỦ NHÂN) */}
      <group
        position={[0, 3.65, -2.5]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          showToast(
            'Đại Sảnh Chủ Nhân · Trung Tâm Pick Me Up',
            'Nơi chỉ huy 4 Đảo Người Chơi, giao dịch tại Cửa Hàng và quản lý Anh Hùng tại Đại Sảnh Anh Hùng.',
          );
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setCitadelHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setCitadelHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Monumental Stone Citadel Plinth */}
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[14.2, 1.1, 11.4]} />
          <meshStandardMaterial color="#9E9489" roughness={0.9} flatShading />
        </mesh>

        {/* Lower Grand Hall */}
        <mesh position={[0, 3.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[12.4, 5.2, 9.6]} />
          <meshStandardMaterial color="#EFE5D5" roughness={0.85} flatShading />
        </mesh>
        {/* Grand Arched Portal */}
        <mesh position={[0, 2.4, 5.2]} castShadow>
          <boxGeometry args={[4.2, 3.8, 1.2]} />
          <meshStandardMaterial color="#684730" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 2.2, 5.84]}>
          <boxGeometry args={[2.5, 3.1, 0.1]} />
          <meshStandardMaterial
            color="#FFF2CC"
            emissive="#FFAD42"
            emissiveIntensity={windowGlow}
            roughness={0.4}
          />
        </mesh>
        {/* Glowing Lower Hall Windows */}
        {[-4.2, 4.2].map((wx, idx) => (
          <mesh key={idx} position={[wx, 3.4, 4.86]}>
            <boxGeometry args={[1.65, 2.1, 0.1]} />
            <meshStandardMaterial
              color="#FFF0C8"
              emissive="#FFB64B"
              emissiveIntensity={windowGlow}
              roughness={0.42}
            />
          </mesh>
        ))}

        {/* Tier 1 Sloped Roof + Static White Snow Blanket */}
        <mesh position={[0, 7.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[10.5, 3.6, 4]} />
          <meshStandardMaterial color="#C88246" roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0, 7.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[10.1, 3.35, 4]} />
          <meshStandardMaterial color="#F5F8FC" roughness={0.8} flatShading />
        </mesh>

        {/* 4 Tall Corner Buttress Spire Turrets */}
        {[
          [-6.4, 4.0, 3.8],
          [6.4, 4.0, 3.8],
          [-6.4, 4.0, -3.8],
          [6.4, 4.0, -3.8],
        ].map(([tx, ty, tz], idx) => (
          <group key={idx} position={[tx, ty, tz]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[2.7, 6.8, 2.7]} />
              <meshStandardMaterial color="#E6DCcb" roughness={0.86} flatShading />
            </mesh>
            <mesh position={[0, 1.0, tz > 0 ? 1.4 : -1.4]}>
              <boxGeometry args={[0.8, 1.75, 0.1]} />
              <meshStandardMaterial
                color="#FFF0C8"
                emissive="#FFB64B"
                emissiveIntensity={windowGlow}
                roughness={0.42}
              />
            </mesh>
            <mesh position={[0, 4.8, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[2.35, 3.2, 4]} />
              <meshStandardMaterial color="#C88246" roughness={0.8} flatShading />
            </mesh>
            <mesh position={[0, 5.05, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[2.22, 2.95, 4]} />
              <meshStandardMaterial color="#F7FAFD" roughness={0.78} flatShading />
            </mesh>
          </group>
        ))}

        {/* Tier 2 Upper Command Keep */}
        <mesh position={[0, 10.6, -0.3]} castShadow receiveShadow>
          <boxGeometry args={[7.2, 5.4, 6.2]} />
          <meshStandardMaterial color="#F1E8D9" roughness={0.84} flatShading />
        </mesh>
        {[-2.1, 0, 2.1].map((wx, idx) => (
          <mesh key={idx} position={[wx, 11.0, 2.86]}>
            <boxGeometry args={[0.92, 2.1, 0.1]} />
            <meshStandardMaterial
              color="#FFF4D1"
              emissive="#FFBE4F"
              emissiveIntensity={windowGlow}
              roughness={0.4}
            />
          </mesh>
        ))}

        {/* Tier 2 Tall Golden-Trimmed Snow Spire Roof */}
        <mesh position={[0, 15.8, -0.3]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[6.2, 6.2, 4]} />
          <meshStandardMaterial color="#D48D3B" roughness={0.78} flatShading />
        </mesh>
        <mesh position={[0, 16.15, -0.3]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[5.9, 5.8, 4]} />
          <meshStandardMaterial color="#F7FAFD" roughness={0.78} flatShading />
        </mesh>

        {/* Rotating Golden Command Halo & Floating Spire Crystal */}
        <mesh
          ref={citadelRingRef}
          position={[0, 19.6, -0.3]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[2.35, 0.14, 6, 20]} />
          <meshStandardMaterial
            color="#FFE280"
            emissive="#FFBA36"
            emissiveIntensity={0.65 + lampStrength * 2.0}
            roughness={0.3}
            metalness={0.5}
          />
        </mesh>
        <mesh ref={citadelCrystalRef} position={[0, 20.6, -0.3]}>
          <octahedronGeometry args={[1.05, 0]} />
          <meshStandardMaterial
            color="#FFF3B8"
            emissive="#FFBD3B"
            emissiveIntensity={0.8 + lampStrength * 2.3}
            roughness={0.22}
            flatShading
          />
        </mesh>

        {citadelHovered && (
          <Html position={[0, 23.0, 0]} center distanceFactor={72} style={{ pointerEvents: 'none' }}>
            <div className="whitespace-nowrap rounded-full border border-[#DFD5C0] bg-[#F7F3E9]/95 px-3 py-1 text-[11px] font-semibold text-[#3E3125] shadow-md">
              Đại Sảnh Chủ Nhân · Pick Me Up Citadel
            </div>
          </Html>
        )}
      </group>

      {/* 2. INTERACTIVE 3D SHOP BUILDING (CỬA HÀNG GIAO DỊCH) */}
      <group
        position={[15.8, 2.2, 10.2]}
        rotation={[0, -0.58, 0]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          setShopModalOpen(true);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setShopHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setShopHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Warm stone guild base */}
        <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.8, 0.6, 6.2]} />
          <meshStandardMaterial color="#9F9283" roughness={0.9} flatShading />
        </mesh>
        {/* Timber & Cream Trade Hall */}
        <mesh position={[0, 2.25, -0.25]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 3.4, 4.8]} />
          <meshStandardMaterial
            color={shopHovered ? '#FAF1DF' : '#F2E7D3'}
            roughness={0.84}
            flatShading
          />
        </mesh>
        {/* Glowing Trade Windows & Counter */}
        <mesh position={[0, 1.85, 2.2]}>
          <boxGeometry args={[4.4, 1.65, 0.12]} />
          <meshStandardMaterial
            color="#FFF2CC"
            emissive="#FFB242"
            emissiveIntensity={shopGlow}
            roughness={0.35}
          />
        </mesh>
        {/* Red-Gold Striped Front Awning */}
        <mesh position={[0, 3.2, 2.85]} rotation={[0.25, 0, 0]} castShadow>
          <boxGeometry args={[6.2, 0.24, 2.1]} />
          <meshStandardMaterial color="#C8463F" roughness={0.78} flatShading />
        </mesh>
        <mesh position={[0, 3.38, 2.8]} rotation={[0.25, 0, 0]}>
          <boxGeometry args={[6.25, 0.14, 1.95]} />
          <meshStandardMaterial color="#F5F8FC" roughness={0.8} flatShading />
        </mesh>
        {/* Pitched Roof + Static Snow Blanket */}
        <mesh position={[0, 5.1, -0.25]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[5.5, 2.6, 4]} />
          <meshStandardMaterial color="#B5653B" roughness={0.82} flatShading />
        </mesh>
        <mesh position={[0, 5.34, -0.25]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[5.3, 2.45, 4]} />
          <meshStandardMaterial color="#F6F9FD" roughness={0.8} flatShading />
        </mesh>
        {/* Outdoor Merchant Goods Stall */}
        <mesh position={[0, 0.9, 2.95]} castShadow>
          <boxGeometry args={[4.6, 0.85, 1.1]} />
          <meshStandardMaterial color="#8A5A36" roughness={0.88} flatShading />
        </mesh>
        {/* Floating Rotating Golden Coin/Shield Shop Emblem */}
        <group ref={shopEmblemRef} position={[0, 6.9, 1.1]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.92, 0.92, 0.24, 10]} />
            <meshStandardMaterial
              color="#FFE27A"
              emissive="#FFB52E"
              emissiveIntensity={shopGlow}
              roughness={0.28}
              metalness={0.55}
              flatShading
            />
          </mesh>
          <mesh position={[0, 0, 0.16]}>
            <octahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial color="#D94B3D" roughness={0.4} flatShading />
          </mesh>
        </group>

        {shopHovered && (
          <Html position={[0, 8.6, 0.6]} center distanceFactor={58} style={{ pointerEvents: 'none' }}>
            <div className="whitespace-nowrap rounded-full border border-[#C88435] bg-[#4A3A2B] px-3 py-1 text-[11px] font-bold text-[#FFE8B3] shadow-md">
              Cửa Hàng Giao Dịch · Nhấn để mở
            </div>
          </Html>
        )}
      </group>

      {/* 3. INTERACTIVE 3D HERO HALL (ĐẠI SẢNH ANH HÙNG - HeroHall) */}
      <group
        name="HeroHall"
        position={[-15.8, 2.2, 10.2]}
        rotation={[0, 0.58, 0]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          setHeroHallModalOpen(true);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHeroHallHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHeroHallHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Stepped Octagonal Hero Hall Altar */}
        <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[5.4, 5.8, 0.64, 8]} />
          <meshStandardMaterial color="#878394" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[4.4, 4.7, 0.42, 8]} />
          <meshStandardMaterial color="#3B3654" roughness={0.72} flatShading />
        </mesh>

        {/* Rotating Glowing Arcane Rune Circles */}
        <mesh ref={hallOuterRuneRef} position={[0, 1.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.15, 3.85, 24]} />
          <meshStandardMaterial
            color="#B89BFF"
            emissive="#7C4DFF"
            emissiveIntensity={hallGlow}
            side={2}
            transparent
            opacity={0.92}
          />
        </mesh>
        <mesh ref={hallInnerRuneRef} position={[0, 1.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.65, 2.25, 6]} />
          <meshStandardMaterial
            color="#9BF6FF"
            emissive="#38E2FF"
            emissiveIntensity={hallGlow}
            side={2}
            transparent
            opacity={0.92}
          />
        </mesh>

        {/* 6 Crystal Obelisk Pillars encircling the Hero Hall */}
        {[0, 1, 2, 3, 4, 5].map((idx) => {
          const ang = (idx / 6) * Math.PI * 2;
          const px = Math.cos(ang) * 4.55;
          const pz = Math.sin(ang) * 4.55;
          return (
            <group key={idx} position={[px, 0.64, pz]}>
              <mesh position={[0, 1.85, 0]} castShadow>
                <cylinderGeometry args={[0.32, 0.48, 3.7, 6]} />
                <meshStandardMaterial color="#6A6482" roughness={0.78} flatShading />
              </mesh>
              <mesh position={[0, 4.2, 0]}>
                <octahedronGeometry args={[0.45, 0]} />
                <meshStandardMaterial
                  color="#C9B3FF"
                  emissive={idx % 2 === 0 ? '#7C4DFF' : '#32D8FF'}
                  emissiveIntensity={hallGlow}
                  roughness={0.22}
                  flatShading
                />
              </mesh>
            </group>
          );
        })}

        {/* Levitating Central Hero Hall Prism */}
        <mesh ref={hallPrismRef} position={[0, 4.2, 0]}>
          <octahedronGeometry args={[1.15, 0]} />
          <meshStandardMaterial
            color="#E8DCFF"
            emissive="#8F5BFF"
            emissiveIntensity={hallGlow * 1.15}
            roughness={0.18}
            metalness={0.25}
            flatShading
          />
        </mesh>

        {/* Gentle Translucent Skyward Energy Beam */}
        <mesh position={[0, 8.8, 0]}>
          <cylinderGeometry args={[0.45, 1.85, 15.5, 12, 1, true]} />
          <meshBasicMaterial
            color="#8D6BFF"
            transparent
            opacity={heroHallHovered ? 0.34 : 0.2}
            side={2}
            depthWrite={false}
          />
        </mesh>

        {heroHallHovered && (
          <Html position={[0, 9.2, 0]} center distanceFactor={58} style={{ pointerEvents: 'none' }}>
            <div className="whitespace-nowrap rounded-full border border-[#9B6BFF] bg-[#2F234A] px-3 py-1 text-[11px] font-bold text-[#EAE0FF] shadow-md">
              Đại Sảnh Anh Hùng · Pick Me Up · Nhấn để mở
            </div>
          </Html>
        )}
      </group>

      {/* 4. QUEST NOTICE BOARD (BẢNG NHIỆM VỤ) AT FRONT AVENUE */}
      <group position={[0, 2.2, 21.8]}>
        {[-1.5, 1.5].map((px, idx) => (
          <mesh key={idx} position={[px, 1.4, 0]} castShadow>
            <boxGeometry args={[0.24, 2.8, 0.24]} />
            <meshStandardMaterial color="#5E402A" roughness={0.88} flatShading />
          </mesh>
        ))}
        <mesh position={[0, 1.85, 0]} castShadow>
          <boxGeometry args={[3.4, 1.8, 0.18]} />
          <meshStandardMaterial color="#8B5D3B" roughness={0.86} flatShading />
        </mesh>
        {/* Pinned Parchment Quest Flyers */}
        {[-0.95, 0, 0.95].map((qx, idx) => (
          <mesh key={idx} position={[qx, 1.9 + (idx === 1 ? 0.1 : -0.05), 0.12]}>
            <boxGeometry args={[0.72, 0.88, 0.03]} />
            <meshStandardMaterial color="#F7F1E2" roughness={0.82} />
          </mesh>
        ))}
        {/* Snow-dusted little roof over notice board */}
        <mesh position={[0, 2.95, 0]} rotation={[0.18, 0, 0]} castShadow>
          <boxGeometry args={[3.9, 0.18, 0.95]} />
          <meshStandardMaterial color="#B86B43" roughness={0.82} flatShading />
        </mesh>
        <mesh position={[0, 3.08, -0.02]} rotation={[0.18, 0, 0]}>
          <boxGeometry args={[3.95, 0.12, 0.88]} />
          <meshStandardMaterial color="#F5F8FC" roughness={0.8} flatShading />
        </mesh>
      </group>
    </group>
  );
}
