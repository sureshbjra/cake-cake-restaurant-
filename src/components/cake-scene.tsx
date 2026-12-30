"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import { Color, MathUtils, type Group, type Mesh, type MeshStandardMaterial } from "three";
import { CAKE_FLAVORS, type CakeFlavorSpec } from "@/data/bakery-data";
import { useBakeryStore, type CakeTierId } from "@/store/use-bakery-store";

function PearlRing({
  radius,
  y,
  count,
  color,
  size = 0.085,
}: {
  radius: number;
  y: number;
  count: number;
  color: string;
  size?: number;
}) {
  const positions = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      return [Math.cos(angle) * radius, y, Math.sin(angle) * radius] as const;
    });
  }, [count, radius, y]);

  return (
    <group>
      {positions.map((pos, idx) => (
        <mesh key={idx} position={[pos[0], pos[1], pos[2]]} castShadow>
          <sphereGeometry args={[size, 14, 14]} />
          <meshStandardMaterial color={color} roughness={0.32} metalness={0.08} />
        </mesh>
      ))}
    </group>
  );
}

function DripRing({
  radius,
  y,
  count,
  color,
}: {
  radius: number;
  y: number;
  count: number;
  color: string;
}) {
  const drips = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const length = 0.14 + ((i * 7) % 5) * 0.048;
      return {
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        length,
      };
    });
  }, [count, radius]);

  return (
    <group>
      <mesh position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[radius - 0.02, 0.068, 16, 48]} />
        <meshStandardMaterial color={color} roughness={0.14} metalness={0.15} />
      </mesh>
      {drips.map((d, idx) => (
        <group key={idx} position={[d.x, y - d.length * 0.5, d.z]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.044, 0.036, d.length, 10]} />
            <meshStandardMaterial color={color} roughness={0.14} metalness={0.15} />
          </mesh>
          <mesh position={[0, -d.length * 0.5, 0]}>
            <sphereGeometry args={[0.044, 10, 10]} />
            <meshStandardMaterial color={color} roughness={0.14} metalness={0.15} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Candle({
  position,
  lit,
  phase,
}: {
  position: [number, number, number];
  lit: boolean;
  phase: number;
}) {
  const flameRef = useRef<Mesh>(null);

  useFrame((state) => {
    if (!flameRef.current || !lit) return;
    const t = state.clock.getElapsedTime() + phase;
    const flicker = 1 + Math.sin(t * 14) * 0.12 + Math.cos(t * 23) * 0.06;
    flameRef.current.scale.set(0.95, flicker, 0.95);
    flameRef.current.position.y = 0.25 + Math.sin(t * 11) * 0.008;
  });

  return (
    <group position={position}>
      {/* Wax cylinder */}
      <mesh castShadow>
        <cylinderGeometry args={[0.032, 0.035, 0.34, 14]} />
        <meshStandardMaterial color="#fff8e8" roughness={0.45} />
      </mesh>
      {/* Wick */}
      <mesh position={[0, 0.19, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.05, 6]} />
        <meshStandardMaterial color="#2b1e16" />
      </mesh>
      {/* Animated flame */}
      {lit && (
        <mesh ref={flameRef} position={[0, 0.25, 0]}>
          <coneGeometry args={[0.034, 0.11, 12]} />
          <meshStandardMaterial
            color="#ffcf56"
            emissive="#ff8b22"
            emissiveIntensity={2.2}
            roughness={0.2}
          />
        </mesh>
      )}
    </group>
  );
}

function CelebrationCakeModel({
  flavor,
  paused,
  isExploded,
  candlesLit,
  selectedTier,
  onSelectTier,
}: {
  flavor: CakeFlavorSpec;
  paused: boolean;
  isExploded: boolean;
  candlesLit: boolean;
  selectedTier: CakeTierId;
  onSelectTier: (tier: CakeTierId) => void;
}) {
  const rootRef = useRef<Group>(null);
  const standRef = useRef<Group>(null);
  const baseRef = useRef<Group>(null);
  const midRef = useRef<Group>(null);
  const topRef = useRef<Group>(null);
  const topperRef = useRef<Group>(null);
  const macaronLeftRef = useRef<Mesh>(null);
  const macaronRightRef = useRef<Mesh>(null);

  const baseMatRef = useRef<MeshStandardMaterial>(null);
  const midMatRef = useRef<MeshStandardMaterial>(null);
  const topMatRef = useRef<MeshStandardMaterial>(null);

  const [hoveredTier, setHoveredTier] = useState<CakeTierId>(null);

  const targetBase = useMemo(() => new Color(flavor.baseColor), [flavor.baseColor]);
  const targetFrosting = useMemo(() => new Color(flavor.frostingColor), [flavor.frostingColor]);

  const berryPositions = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => {
        const angle = (i / 6) * Math.PI * 2;
        return [Math.cos(angle) * 0.42, 0.3, Math.sin(angle) * 0.42] as const;
      }),
    []
  );

  const candlePositions = useMemo<[number, number, number][]>(
    () => [
      [-0.22, 0.41, 0.16],
      [0.22, 0.41, 0.16],
      [0, 0.41, -0.24],
    ],
    []
  );

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();

    // Smoothly morph colors when flavor changes
    baseMatRef.current?.color.lerp(targetBase, delta * 5.5);
    topMatRef.current?.color.lerp(targetBase, delta * 5.5);
    midMatRef.current?.color.lerp(targetFrosting, delta * 5.5);

    // Subtle rotation + pointer parallax tilt
    if (rootRef.current) {
      if (!paused) {
        rootRef.current.rotation.y += delta * 0.34;
      }
      const targetTiltX = MathUtils.clamp(-state.pointer.y * 0.12, -0.14, 0.14);
      const targetTiltZ = MathUtils.clamp(state.pointer.x * 0.09, -0.12, 0.12);
      rootRef.current.rotation.x = MathUtils.lerp(
        rootRef.current.rotation.x,
        paused ? 0 : targetTiltX,
        delta * 4
      );
      rootRef.current.rotation.z = MathUtils.lerp(
        rootRef.current.rotation.z,
        paused ? 0 : targetTiltZ,
        delta * 4
      );
    }

    // Exploded layer vertical offsets with smooth spring interpolation
    const explode = isExploded ? 1 : 0;
    const smooth = delta * 5.5;

    if (standRef.current) {
      standRef.current.position.y = MathUtils.lerp(
        standRef.current.position.y,
        -explode * 0.34,
        smooth
      );
    }
    if (baseRef.current) {
      baseRef.current.position.y = MathUtils.lerp(
        baseRef.current.position.y,
        0.28 + explode * 0.06,
        smooth
      );
      const s = hoveredTier === "base" || selectedTier === "base" ? 1.045 : 1;
      baseRef.current.scale.setScalar(
        MathUtils.lerp(baseRef.current.scale.x, s, delta * 8)
      );
    }
    if (midRef.current) {
      midRef.current.position.y = MathUtils.lerp(
        midRef.current.position.y,
        1.0 + explode * 0.56,
        smooth
      );
      const s = hoveredTier === "middle" || selectedTier === "middle" ? 1.055 : 1;
      midRef.current.scale.setScalar(
        MathUtils.lerp(midRef.current.scale.x, s, delta * 8)
      );
    }
    if (topRef.current) {
      topRef.current.position.y = MathUtils.lerp(
        topRef.current.position.y,
        1.58 + explode * 1.08,
        smooth
      );
      const s = hoveredTier === "top" || selectedTier === "top" ? 1.07 : 1;
      topRef.current.scale.setScalar(
        MathUtils.lerp(topRef.current.scale.x, s, delta * 8)
      );
    }
    if (topperRef.current) {
      topperRef.current.position.y = MathUtils.lerp(
        topperRef.current.position.y,
        2.06 + explode * 1.45,
        smooth
      );
      topperRef.current.rotation.y += paused ? 0 : delta * 0.85;
    }

    // Orbiting macarons bob smoothly
    if (macaronLeftRef.current) {
      macaronLeftRef.current.position.y = 1.05 + Math.sin(t * 1.6) * 0.16;
      macaronLeftRef.current.rotation.z = 0.6 + Math.sin(t * 1.1) * 0.15;
    }
    if (macaronRightRef.current) {
      macaronRightRef.current.position.y = 0.62 + Math.cos(t * 1.4) * 0.18;
      macaronRightRef.current.rotation.x = -0.3 + Math.cos(t) * 0.18;
    }
  });

  const handlePointerOver = (tier: CakeTierId) => {
    setHoveredTier(tier);
    document.body.style.cursor = "pointer";
  };
  const handlePointerOut = () => {
    setHoveredTier(null);
    document.body.style.cursor = "auto";
  };

  return (
    <Float
      speed={paused ? 0 : 1.5}
      rotationIntensity={paused ? 0 : 0.04}
      floatIntensity={paused ? 0 : 0.18}
    >
      <group ref={rootRef} position={[0, isExploded ? -1.08 : -0.82, 0]}>
        {/* Golden cake stand */}
        <group ref={standRef}>
          <mesh position={[0, -0.18, 0]} receiveShadow castShadow>
            <cylinderGeometry args={[1.64, 1.56, 0.1, 48]} />
            <meshStandardMaterial
              color={flavor.plateAccent}
              roughness={0.22}
              metalness={0.78}
            />
          </mesh>
          <mesh position={[0, -0.48, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.42, 0.55, 32]} />
            <meshStandardMaterial
              color={flavor.plateAccent}
              roughness={0.24}
              metalness={0.8}
            />
          </mesh>
          <mesh position={[0, -0.76, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.8, 0.9, 0.1, 36]} />
            <meshStandardMaterial
              color={flavor.plateAccent}
              roughness={0.22}
              metalness={0.78}
            />
          </mesh>
        </group>

        {/* Bottom tier (clickable) */}
        <group
          ref={baseRef}
          position={[0, 0.28, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectTier(selectedTier === "base" ? null : "base");
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            handlePointerOver("base");
          }}
          onPointerOut={handlePointerOut}
        >
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[1.32, 1.35, 0.82, 48]} />
            <meshStandardMaterial
              ref={baseMatRef}
              color={flavor.baseColor}
              roughness={0.5}
            />
          </mesh>
          {/* Inner cream layer visible when exploded */}
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[1.29, 1.29, 0.12, 36]} />
            <meshStandardMaterial color={flavor.frostingColor} roughness={0.4} />
          </mesh>
          <PearlRing
            radius={1.32}
            y={-0.36}
            count={26}
            color={flavor.frostingColor}
            size={0.075}
          />
          <DripRing
            radius={1.32}
            y={0.4}
            count={16}
            color={flavor.dripColor}
          />
        </group>

        {/* Middle tier (clickable) */}
        <group
          ref={midRef}
          position={[0, 1.0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectTier(selectedTier === "middle" ? null : "middle");
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            handlePointerOver("middle");
          }}
          onPointerOut={handlePointerOut}
        >
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.96, 0.99, 0.68, 48]} />
            <meshStandardMaterial
              ref={midMatRef}
              color={flavor.frostingColor}
              roughness={0.4}
            />
          </mesh>
          <PearlRing
            radius={0.97}
            y={-0.28}
            count={22}
            color={flavor.plateAccent}
            size={0.056}
          />
          <DripRing
            radius={0.96}
            y={0.34}
            count={12}
            color={flavor.dripColor}
          />
        </group>

        {/* Top tier + candles (clickable) */}
        <group
          ref={topRef}
          position={[0, 1.58, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectTier(selectedTier === "top" ? null : "top");
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            handlePointerOver("top");
          }}
          onPointerOut={handlePointerOut}
        >
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.62, 0.64, 0.52, 48]} />
            <meshStandardMaterial
              ref={topMatRef}
              color={flavor.baseColor}
              roughness={0.48}
            />
          </mesh>
          <PearlRing
            radius={0.62}
            y={-0.21}
            count={16}
            color={flavor.frostingColor}
            size={0.052}
          />
          {berryPositions.map((p, i) => (
            <mesh key={i} position={[p[0], p[1], p[2]]} castShadow>
              <sphereGeometry args={[0.105, 16, 16]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? flavor.berryColor : flavor.frostingColor}
                roughness={i % 2 === 0 ? 0.22 : 0.4}
              />
            </mesh>
          ))}
          {candlePositions.map((pos, i) => (
            <Candle key={i} position={pos} lit={candlesLit} phase={i * 1.7} />
          ))}
        </group>

        {/* Golden rotating halo topper */}
        <group ref={topperRef} position={[0, 2.06, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.11, 20, 20]} />
            <meshStandardMaterial
              color={flavor.plateAccent}
              roughness={0.18}
              metalness={0.85}
            />
          </mesh>
          <mesh position={[0, 0.14, 0]} rotation={[0.35, 0, 0.25]} castShadow>
            <torusGeometry args={[0.28, 0.024, 14, 36]} />
            <meshStandardMaterial
              color={flavor.plateAccent}
              roughness={0.18}
              metalness={0.85}
            />
          </mesh>
        </group>

        {/* Orbiting decorative macarons */}
        <mesh
          ref={macaronLeftRef}
          position={[-1.92, 1.05, 0.35]}
          rotation={[0.4, 0.2, 0.6]}
          castShadow
        >
          <cylinderGeometry args={[0.19, 0.19, 0.13, 24]} />
          <meshStandardMaterial color={flavor.frostingColor} roughness={0.44} />
        </mesh>
        <mesh
          ref={macaronRightRef}
          position={[1.88, 0.62, -0.35]}
          rotation={[-0.3, 0.4, -0.4]}
          castShadow
        >
          <cylinderGeometry args={[0.18, 0.18, 0.12, 24]} />
          <meshStandardMaterial color={flavor.berryColor} roughness={0.38} />
        </mesh>
      </group>
    </Float>
  );
}

export default function CakeScene() {
  const activeFlavorId = useBakeryStore((s) => s.activeFlavor);
  const isRotationPaused = useBakeryStore((s) => s.isRotationPaused);
  const isExploded = useBakeryStore((s) => s.isExploded);
  const candlesLit = useBakeryStore((s) => s.candlesLit);
  const selectedTier = useBakeryStore((s) => s.selectedTier);
  const setSelectedTier = useBakeryStore((s) => s.setSelectedTier);

  const flavor =
    CAKE_FLAVORS.find((f) => f.id === activeFlavorId) ?? CAKE_FLAVORS[0];

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 1.6, 5.8], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
      onPointerMissed={() => setSelectedTier(null)}
      aria-label={`Interactive 3D preview of ${flavor.name} three-tier cake`}
    >
      <ambientLight intensity={0.72} />
      <directionalLight
        position={[4, 6, 4]}
        intensity={1.4}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-4, 3, -3]} intensity={0.48} color="#ffdcc4" />
      {candlesLit && (
        <pointLight
          position={[0, 1.5, 0]}
          intensity={1.4}
          distance={4.5}
          color="#ffba5a"
        />
      )}
      <Environment preset="studio" />

      {!isRotationPaused && (
        <Sparkles
          count={38}
          scale={[5.2, 4.2, 4.2]}
          size={2.4}
          speed={0.42}
          color="#d9a552"
          opacity={0.7}
        />
      )}

      <CelebrationCakeModel
        flavor={flavor}
        paused={isRotationPaused}
        isExploded={isExploded}
        candlesLit={candlesLit}
        selectedTier={selectedTier}
        onSelectTier={setSelectedTier}
      />

      <ContactShadows
        position={[0, -1.66, 0]}
        opacity={0.55}
        scale={7.2}
        blur={2.8}
        far={4}
        color="#140302"
      />
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2}
      />
    </Canvas>
  );
}
