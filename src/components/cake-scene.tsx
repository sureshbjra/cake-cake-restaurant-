"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  OrbitControls,
} from "@react-three/drei";
import type { Group } from "three";
import { CAKE_FLAVORS, type CakeFlavorSpec } from "@/data/bakery-data";
import { useBakeryStore } from "@/store/use-bakery-store";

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
          <meshStandardMaterial color={color} roughness={0.35} metalness={0.05} />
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
      const length = 0.14 + ((i * 7) % 5) * 0.045;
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
        <torusGeometry args={[radius - 0.02, 0.065, 16, 48]} />
        <meshStandardMaterial color={color} roughness={0.18} metalness={0.12} />
      </mesh>
      {drips.map((d, idx) => (
        <group key={idx} position={[d.x, y - d.length * 0.5, d.z]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.042, 0.036, d.length, 10]} />
            <meshStandardMaterial color={color} roughness={0.18} metalness={0.12} />
          </mesh>
          <mesh position={[0, -d.length * 0.5, 0]}>
            <sphereGeometry args={[0.042, 10, 10]} />
            <meshStandardMaterial color={color} roughness={0.16} metalness={0.12} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CelebrationCakeModel({
  flavor,
  paused,
}: {
  flavor: CakeFlavorSpec;
  paused: boolean;
}) {
  const groupRef = useRef<Group>(null);

  useFrame((_, delta) => {
    if (!paused && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.28;
    }
  });

  const berryPositions = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => {
        const angle = (i / 6) * Math.PI * 2;
        return [Math.cos(angle) * 0.42, 1.88, Math.sin(angle) * 0.42] as const;
      }),
    []
  );

  return (
    <Float
      speed={paused ? 0 : 1.4}
      rotationIntensity={paused ? 0 : 0.06}
      floatIntensity={paused ? 0 : 0.22}
    >
      <group ref={groupRef} position={[0, -0.78, 0]}>
        {/* Golden cake stand */}
        <mesh position={[0, -0.18, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.62, 1.54, 0.1, 48]} />
          <meshStandardMaterial
            color={flavor.plateAccent}
            roughness={0.26}
            metalness={0.72}
          />
        </mesh>
        <mesh position={[0, -0.48, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.42, 0.55, 32]} />
          <meshStandardMaterial
            color={flavor.plateAccent}
            roughness={0.28}
            metalness={0.75}
          />
        </mesh>
        <mesh position={[0, -0.76, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.78, 0.88, 0.1, 36]} />
          <meshStandardMaterial
            color={flavor.plateAccent}
            roughness={0.26}
            metalness={0.72}
          />
        </mesh>

        {/* Bottom tier */}
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.32, 1.35, 0.82, 48]} />
          <meshStandardMaterial color={flavor.baseColor} roughness={0.55} />
        </mesh>
        <PearlRing
          radius={1.32}
          y={-0.08}
          count={26}
          color={flavor.frostingColor}
          size={0.075}
        />
        <DripRing
          radius={1.32}
          y={0.68}
          count={16}
          color={flavor.dripColor}
        />

        {/* Middle tier */}
        <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.96, 0.99, 0.68, 48]} />
          <meshStandardMaterial color={flavor.frostingColor} roughness={0.45} />
        </mesh>
        <PearlRing
          radius={0.97}
          y={0.72}
          count={22}
          color={flavor.plateAccent}
          size={0.055}
        />
        <DripRing
          radius={0.96}
          y={1.34}
          count={12}
          color={flavor.dripColor}
        />

        {/* Top tier */}
        <mesh position={[0, 1.58, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.62, 0.64, 0.52, 48]} />
          <meshStandardMaterial color={flavor.baseColor} roughness={0.5} />
        </mesh>
        <PearlRing
          radius={0.62}
          y={1.37}
          count={16}
          color={flavor.frostingColor}
          size={0.052}
        />

        {/* Top berries & rosettes */}
        {berryPositions.map((p, i) => (
          <mesh key={i} position={[p[0], p[1], p[2]]} castShadow>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? flavor.berryColor : flavor.frostingColor}
              roughness={i % 2 === 0 ? 0.25 : 0.42}
            />
          </mesh>
        ))}

        {/* Golden crown topper sphere & ring */}
        <mesh position={[0, 2.02, 0]} castShadow>
          <sphereGeometry args={[0.14, 20, 20]} />
          <meshStandardMaterial
            color={flavor.plateAccent}
            roughness={0.22}
            metalness={0.82}
          />
        </mesh>
        <mesh position={[0, 2.18, 0]} rotation={[0.3, 0, 0.25]} castShadow>
          <torusGeometry args={[0.26, 0.025, 12, 32]} />
          <meshStandardMaterial
            color={flavor.plateAccent}
            roughness={0.22}
            metalness={0.82}
          />
        </mesh>

        {/* Orbiting decorative macarons */}
        <mesh position={[-1.9, 1.05, 0.4]} rotation={[0.4, 0.2, 0.6]} castShadow>
          <cylinderGeometry args={[0.18, 0.18, 0.12, 24]} />
          <meshStandardMaterial color={flavor.frostingColor} roughness={0.48} />
        </mesh>
        <mesh position={[1.85, 0.6, -0.35]} rotation={[-0.3, 0.4, -0.4]} castShadow>
          <cylinderGeometry args={[0.17, 0.17, 0.11, 24]} />
          <meshStandardMaterial color={flavor.berryColor} roughness={0.42} />
        </mesh>
      </group>
    </Float>
  );
}

export default function CakeScene() {
  const activeFlavorId = useBakeryStore((s) => s.activeFlavor);
  const isRotationPaused = useBakeryStore((s) => s.isRotationPaused);
  const flavor =
    CAKE_FLAVORS.find((f) => f.id === activeFlavorId) ?? CAKE_FLAVORS[0];

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 1.5, 5.2], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
      aria-label={`Interactive 3D preview of ${flavor.name} three-tier cake`}
    >
      <ambientLight intensity={0.7} />
      <directionalLight
        position={[4, 6, 4]}
        intensity={1.35}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-4, 3, -3]} intensity={0.45} color="#ffdcc4" />
      <Environment preset="studio" />
      <CelebrationCakeModel flavor={flavor} paused={isRotationPaused} />
      <ContactShadows
        position={[0, -1.62, 0]}
        opacity={0.35}
        scale={6.5}
        blur={2.4}
        far={4}
        color="#3b2016"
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
